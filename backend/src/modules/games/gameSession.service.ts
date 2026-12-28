import { randomInt, randomUUID } from 'crypto';
import { logger } from '../../utils/logger';
import { CoupleModel } from '../couples/couple.model';
import { canvasId, DrawGuessState } from './engines/drawGuess.engine';
import { ENGINES, GameAction, GameContext, GameRuleError, GameType, isGameType, Players } from './engines';
import { GameMoveModel } from './gameMove.model';
import { GameSessionData, GameSessionModel, GameStroke, GameTimer } from './gameSession.model';

const INVITE_TTL_MS = 15 * 60_000;
const MAX_CAS_RETRIES = 6;
const MOVE_ID_HISTORY = 60;
const MIN_RESUME_MS = 8_000;
const MAX_STROKES = 400;

/** Tells the service whether both partners have the game open. Clocks only run while they do. */
let bothPlayersPresent: (sessionId: string, players: string[]) => boolean = () => false;
export function setPresenceCheck(check: typeof bothPlayersPresent): void {
  bothPlayersPresent = check;
}

const isDuplicateKey = (error: unknown) => (error as { code?: number })?.code === 11000;

export function playersOf(session: GameSessionData): Players {
  return session.players.map(String) as Players;
}

function contextFor(session: GameSessionData): GameContext {
  const { timer } = session;
  return {
    players: playersOf(session),
    firstPlayer: session.firstPlayer,
    randomInt: (max) => randomInt(max),
    remainingMs: timer ? (timer.endsAt ? timer.endsAt.getTime() - Date.now() : timer.remainingMs) : undefined,
  };
}

function nextTimer(session: GameSessionData, state: unknown): GameTimer | null {
  const engine = ENGINES[session.gameType];
  const durationMs = engine.timerMs?.(state) ?? null;
  if (!durationMs || engine.outcome(state, playersOf(session))) return null;
  const key = engine.timerKey?.(state) ?? 'step';
  if (session.timer?.key === key) return session.timer;
  const running = bothPlayersPresent(String(session._id), playersOf(session));
  return { key, durationMs, remainingMs: durationMs, endsAt: running ? new Date(Date.now() + durationMs) : null };
}

/** Everything that follows from a new state, computed by the engine and never by a client. */
function derive(session: GameSessionData, state: Record<string, unknown>) {
  const engine = ENGINES[session.gameType];
  const players = playersOf(session);
  const outcome = engine.outcome(state, players);
  const waiting = engine.waitingOn(state, players);
  const series = { ...session.series };
  if (outcome?.winnerUserId) series[outcome.winnerUserId] = (series[outcome.winnerUserId] ?? 0) + 1;

  return {
    state,
    scores: engine.scores(state, players),
    currentTurnUserId: waiting.length === 1 ? waiting[0] : null,
    timer: nextTimer(session, state),
    ...(outcome
      ? {
          status: 'completed' as const,
          winnerUserId: outcome.winnerUserId,
          isDraw: outcome.isDraw,
          cooperative: Boolean(outcome.cooperative),
          series,
          completedAt: new Date(),
        }
      : {}),
  };
}

async function loadCouple(coupleId: string, userId: string): Promise<Players> {
  const couple = await CoupleModel.findOne({ _id: coupleId, status: 'active' }).lean();
  const members = couple?.members.map(String) ?? [];
  if (members.length !== 2 || !members.includes(userId)) {
    throw new GameRuleError('You need a connected partner to play', 'NO_COUPLE');
  }
  return members as Players;
}

export async function findSession(coupleId: string, sessionId: unknown): Promise<GameSessionData> {
  const session =
    typeof sessionId === 'string' && /^[a-f\d]{24}$/i.test(sessionId)
      ? await GameSessionModel.findOne({ _id: sessionId, coupleId }).lean<GameSessionData>()
      : null;
  if (!session) throw new GameRuleError('We could not find that game', 'NOT_FOUND');
  return session;
}

async function expireStaleInvites(coupleId: string): Promise<void> {
  await GameSessionModel.updateMany(
    { coupleId, status: 'pending', inviteExpiresAt: { $lte: new Date() } },
    { $set: { status: 'expired' }, $unset: { isOpen: 1 } },
  );
}

export async function listOpenSessions(coupleId: string): Promise<GameSessionData[]> {
  await expireStaleInvites(coupleId);
  return GameSessionModel.find({ coupleId, isOpen: true }).sort({ updatedAt: -1 }).lean<GameSessionData[]>();
}

async function activate(session: GameSessionData): Promise<GameSessionData | null> {
  const engine = ENGINES[session.gameType];
  const state = engine.create(contextFor(session)) as Record<string, unknown>;
  return GameSessionModel.findOneAndUpdate(
    { _id: session._id, status: 'pending' },
    { $set: { status: 'active', startedAt: new Date(), ...derive(session, state) }, $inc: { version: 1 } },
    { new: true },
  ).lean<GameSessionData>();
}

export interface InviteResult {
  session: GameSessionData;
  outcome: 'invited' | 'already_invited' | 'accepted' | 'resumed';
}

/** Opens a game: resumes the running one, accepts the partner's waiting invite, or sends a new invite. */
export async function inviteOrResume(coupleId: string, userId: string, gameType: unknown): Promise<InviteResult> {
  if (!isGameType(gameType)) throw new GameRuleError('Unknown game', 'INVALID_INPUT');
  const players = await loadCouple(coupleId, userId);
  await expireStaleInvites(coupleId);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const open = await GameSessionModel.findOne({ coupleId, gameType, isOpen: true }).lean<GameSessionData>();
    if (open?.status === 'active') return { session: open, outcome: 'resumed' };
    if (open && String(open.invitedBy) === userId) return { session: open, outcome: 'already_invited' };
    if (open) {
      const session = await activate(open);
      if (session) return { session, outcome: 'accepted' };
      continue;
    }

    try {
      const created = await GameSessionModel.create({
        coupleId,
        gameType,
        status: 'pending',
        isOpen: true,
        players,
        firstPlayer: randomInt(2),
        invitedBy: userId,
        inviteExpiresAt: new Date(Date.now() + INVITE_TTL_MS),
        scores: { [players[0]]: 0, [players[1]]: 0 },
        series: { [players[0]]: 0, [players[1]]: 0 },
      });
      return { session: created.toObject() as unknown as GameSessionData, outcome: 'invited' };
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
    }
  }
  throw new GameRuleError('Please try again', 'CONFLICT');
}

/** `ref` may carry a session id, or just a game type for clients that only know which game was offered. */
async function findInvite(coupleId: string, ref: { sessionId?: unknown; gameType?: unknown }) {
  if (ref.sessionId) return findSession(coupleId, ref.sessionId);
  if (!isGameType(ref.gameType)) throw new GameRuleError('Unknown game', 'INVALID_INPUT');
  const session = await GameSessionModel.findOne({ coupleId, gameType: ref.gameType, isOpen: true }).lean<GameSessionData>();
  if (!session) throw new GameRuleError('That invitation has expired', 'INVITE_EXPIRED');
  return session;
}

export async function acceptInvite(
  coupleId: string,
  userId: string,
  ref: { sessionId?: unknown; gameType?: unknown },
): Promise<GameSessionData> {
  await loadCouple(coupleId, userId);
  const invite = await findInvite(coupleId, ref);
  if (invite.status === 'active') return invite;
  if (invite.status !== 'pending' || (invite.inviteExpiresAt && invite.inviteExpiresAt <= new Date())) {
    throw new GameRuleError('That invitation has expired', 'INVITE_EXPIRED');
  }
  if (String(invite.invitedBy) === userId) throw new GameRuleError('Your partner has to accept', 'FORBIDDEN');
  const session = await activate(invite);
  return session ?? findSession(coupleId, String(invite._id));
}

/** Declines the partner's invite, or withdraws your own. */
export async function closeInvite(
  coupleId: string,
  userId: string,
  ref: { sessionId?: unknown; gameType?: unknown },
): Promise<{ session: GameSessionData; withdrawn: boolean }> {
  const invite = await findInvite(coupleId, ref);
  const withdrawn = String(invite.invitedBy) === userId;
  const session = await GameSessionModel.findOneAndUpdate(
    { _id: invite._id, status: 'pending' },
    { $set: { status: withdrawn ? 'abandoned' : 'declined', endedBy: userId }, $unset: { isOpen: 1 }, $inc: { version: 1 } },
    { new: true },
  ).lean<GameSessionData>();
  if (!session) throw new GameRuleError('That invitation is no longer open', 'INVITE_EXPIRED');
  return { session, withdrawn };
}

/**
 * Read, compute, then write only if nobody else wrote in between. On conflict the move is
 * re-validated against the fresh state, so simultaneous answers both count and nothing is overwritten.
 */
async function transition(
  coupleId: string,
  sessionId: unknown,
  compute: (session: GameSessionData) => { state: Record<string, unknown>; moveId?: string } | null,
): Promise<{ session: GameSessionData; changed: boolean }> {
  for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt += 1) {
    const session = await findSession(coupleId, sessionId);
    const result = compute(session);
    if (!result) return { session, changed: false };

    const next = derive(session, result.state);
    const update: Record<string, unknown> = { $set: next, $inc: { version: 1 } };
    if (result.moveId) {
      update.$push = { processedMoveIds: { $each: [result.moveId], $slice: -MOVE_ID_HISTORY } };
    }
    if ('status' in next) update.$unset = { isOpen: 1 };
    if (session.gameType === 'draw_guess') {
      const before = canvasId(session.state as unknown as DrawGuessState);
      const after = canvasId(result.state as unknown as DrawGuessState);
      if (before !== after) (update.$set as Record<string, unknown>).canvas = [];
    }

    const saved = await GameSessionModel.findOneAndUpdate(
      // The clock can start or pause without a version bump, so it is part of the comparison.
      { _id: session._id, coupleId, status: 'active', version: session.version, 'timer.endsAt': session.timer?.endsAt ?? null },
      update,
      { new: true },
    ).lean<GameSessionData>();
    if (saved) return { session: saved, changed: true };
  }
  throw new GameRuleError('Your little world is busy, try again', 'CONFLICT');
}

export interface MoveRequest {
  sessionId: unknown;
  action: unknown;
  moveId?: unknown;
  version?: unknown;
}

export async function makeMove(coupleId: string, userId: string, request: MoveRequest) {
  const action = request.action as GameAction;
  if (!action || typeof action !== 'object' || typeof action.type !== 'string') {
    throw new GameRuleError('Invalid move', 'INVALID_INPUT');
  }
  const moveId = typeof request.moveId === 'string' && request.moveId.length <= 64 ? request.moveId : randomUUID();

  const result = await transition(coupleId, request.sessionId, (session) => {
    if (session.processedMoveIds.includes(moveId)) return null;
    if (session.status === 'completed') throw new GameRuleError('This game is finished', 'GAME_OVER');
    if (session.status !== 'active') throw new GameRuleError('This game is not running', 'NOT_ACTIVE');
    if (!playersOf(session).includes(userId)) throw new GameRuleError('This game is not yours', 'FORBIDDEN');
    const engine = ENGINES[session.gameType];
    if (engine.strictVersion && typeof request.version === 'number' && request.version !== session.version) {
      throw new GameRuleError('The board just changed', 'STALE_STATE');
    }
    return { state: engine.apply(session.state, userId, action, contextFor(session)), moveId };
  });

  if (result.changed) {
    GameMoveModel.create({
      sessionId: result.session._id,
      coupleId,
      playerId: userId,
      moveType: action.type,
      payload: action,
      moveId,
      version: result.session.version,
    }).catch((error) => logger.warn('Could not log game move', error));
  }
  return result;
}

/** Runs when a clock reaches zero. Does nothing if the step it belonged to is already over. */
export async function expireTimer(coupleId: string, sessionId: string, timerKey: string) {
  return transition(coupleId, sessionId, (session) => {
    const { timer } = session;
    if (session.status !== 'active' || timer?.key !== timerKey || !timer.endsAt) return null;
    if (timer.endsAt.getTime() > Date.now()) return null;
    const engine = ENGINES[session.gameType];
    return engine.onTimeout ? { state: engine.onTimeout(session.state, contextFor(session)) } : null;
  });
}

/** Starts or pauses the clock when a player opens or leaves the game. Returns null when nothing changed. */
export async function syncTimerWithPresence(coupleId: string, sessionId: string): Promise<GameSessionData | null> {
  for (let attempt = 0; attempt < MAX_CAS_RETRIES; attempt += 1) {
    const session = await findSession(coupleId, sessionId);
    const { timer } = session;
    if (session.status !== 'active' || !timer) return null;
    const shouldRun = bothPlayersPresent(sessionId, playersOf(session));
    if (shouldRun === Boolean(timer.endsAt)) return null;

    const remaining = timer.endsAt ? timer.endsAt.getTime() - Date.now() : timer.remainingMs;
    const remainingMs = Math.min(timer.durationMs, Math.max(MIN_RESUME_MS, remaining));
    const next: GameTimer = { ...timer, remainingMs, endsAt: shouldRun ? new Date(Date.now() + remainingMs) : null };
    // The clock is not a move, so it leaves `version` alone and never invalidates a tap already in flight.
    const saved = await GameSessionModel.findOneAndUpdate(
      { _id: session._id, status: 'active', version: session.version, 'timer.endsAt': timer.endsAt },
      { $set: { timer: next } },
      { new: true },
    ).lean<GameSessionData>();
    if (saved) return saved;
  }
  return null;
}

/** After a restart nobody is connected yet, so every running clock is paused until both return. */
export async function pauseAllTimers(): Promise<void> {
  const running = await GameSessionModel.find({ status: 'active', 'timer.endsAt': { $type: 'date' } }).lean<GameSessionData[]>();
  await Promise.all(
    running.map(({ _id, timer }) =>
      GameSessionModel.updateOne(
        { _id },
        {
          $set: {
            'timer.endsAt': null,
            'timer.remainingMs': Math.max(MIN_RESUME_MS, timer!.endsAt!.getTime() - Date.now()),
          },
        },
      ),
    ),
  );
}

export async function voteRematch(coupleId: string, userId: string, sessionId: unknown) {
  const finished = await findSession(coupleId, sessionId);
  const players = playersOf(finished);
  if (!players.includes(userId)) throw new GameRuleError('This game is not yours', 'FORBIDDEN');
  if (finished.status !== 'completed') throw new GameRuleError('Finish this game first', 'NOT_ACTIVE');

  const voted = await GameSessionModel.findOneAndUpdate(
    { _id: finished._id, status: 'completed' },
    { $addToSet: { rematchVotes: userId } },
    { new: true },
  ).lean<GameSessionData>();
  if (!voted || voted.rematchVotes.length < 2) return { session: voted ?? finished, started: null };

  const draft = {
    coupleId: finished.coupleId,
    gameType: finished.gameType,
    status: 'pending' as const,
    isOpen: true,
    players: finished.players,
    firstPlayer: (finished.firstPlayer === 0 ? 1 : 0) as 0 | 1,
    invitedBy: userId,
    inviteExpiresAt: new Date(Date.now() + INVITE_TTL_MS),
    series: finished.series,
    matchNumber: finished.matchNumber + 1,
  };
  try {
    const created = await GameSessionModel.create(draft);
    const started = await activate(created.toObject() as unknown as GameSessionData);
    return { session: voted, started };
  } catch (error) {
    if (!isDuplicateKey(error)) throw error;
    // The other vote created it first.
    const { session } = await inviteOrResume(coupleId, userId, finished.gameType);
    return { session: voted, started: session };
  }
}

export async function endGame(coupleId: string, userId: string, sessionId: unknown): Promise<GameSessionData> {
  const current = await findSession(coupleId, sessionId);
  const ended = await GameSessionModel.findOneAndUpdate(
    { _id: current._id, isOpen: true },
    {
      $set: { status: 'abandoned', endedBy: userId, timer: null, completedAt: new Date() },
      $unset: { isOpen: 1 },
      $inc: { version: 1 },
    },
    { new: true },
  ).lean<GameSessionData>();
  return ended ?? current;
}

const STROKE_COLOR = /^#[0-9a-f]{6}$/i;

export function parseStroke(input: unknown): GameStroke {
  const stroke = (input ?? {}) as Partial<GameStroke>;
  const points = Array.isArray(stroke.points) ? stroke.points.slice(0, 1200) : [];
  const valid =
    typeof stroke.id === 'string' && stroke.id.length <= 64 &&
    typeof stroke.canvasId === 'string' && stroke.canvasId.length <= 16 &&
    typeof stroke.color === 'string' && STROKE_COLOR.test(stroke.color) &&
    typeof stroke.width === 'number' && stroke.width > 0 && stroke.width <= 0.2 &&
    points.length >= 2 && points.length % 2 === 0 &&
    points.every((value) => typeof value === 'number' && value >= -0.05 && value <= 1.05);
  if (!valid) throw new GameRuleError('Invalid stroke', 'INVALID_INPUT');
  return { id: stroke.id!, canvasId: stroke.canvasId!, color: stroke.color!, width: stroke.width!, points };
}

/** Saves a finished stroke. The filter makes it impossible to draw out of turn or on an old canvas. */
export async function saveStroke(coupleId: string, userId: string, sessionId: unknown, stroke: GameStroke): Promise<boolean> {
  const [round, clears] = stroke.canvasId.split('-').map(Number);
  const session = await findSession(coupleId, sessionId);
  const result = await GameSessionModel.updateOne(
    {
      _id: session._id,
      gameType: 'draw_guess',
      status: 'active',
      'state.drawerId': userId,
      'state.phase': 'drawing',
      'state.round': round,
      'state.clears': clears,
      'canvas.id': { $ne: stroke.id },
      [`canvas.${MAX_STROKES - 1}`]: { $exists: false },
    },
    { $push: { canvas: stroke } },
  );
  return result.modifiedCount === 1;
}

/** Cheap check for in-progress strokes, which are relayed but not stored. */
export async function canDraw(coupleId: string, userId: string, sessionId: unknown): Promise<boolean> {
  const session = await findSession(coupleId, sessionId);
  const state = session.state as unknown as DrawGuessState;
  return session.gameType === 'draw_guess' && session.status === 'active' && state.drawerId === userId && state.phase === 'drawing';
}

export function sessionSummary(session: GameSessionData) {
  const active = session.status === 'active';
  return {
    sessionId: String(session._id),
    gameType: session.gameType,
    status: session.status,
    invitedBy: session.invitedBy ? String(session.invitedBy) : null,
    inviteExpiresAt: session.inviteExpiresAt ?? null,
    waitingOn: active ? ENGINES[session.gameType].waitingOn(session.state, playersOf(session)) : [],
    scores: session.scores,
    version: session.version,
    updatedAt: session.updatedAt,
  };
}

/** The game as one particular player may see it. */
export function sessionView(session: GameSessionData, userId: string) {
  const engine = ENGINES[session.gameType];
  const started = session.status === 'active' || session.status === 'completed' || session.status === 'abandoned';
  const hasState = started && Object.keys(session.state ?? {}).length > 0;
  return {
    _id: String(session._id),
    ...sessionSummary(session),
    players: playersOf(session),
    state: hasState ? engine.view(session.state, userId, playersOf(session)) : null,
    series: session.series,
    matchNumber: session.matchNumber,
    currentTurnUserId: session.currentTurnUserId ? String(session.currentTurnUserId) : null,
    winnerUserId: session.winnerUserId ? String(session.winnerUserId) : null,
    isDraw: Boolean(session.isDraw),
    cooperative: Boolean(session.cooperative),
    timer: session.timer,
    rematchVotes: session.rematchVotes,
    endedBy: session.endedBy ? String(session.endedBy) : null,
    canvas: session.gameType === 'draw_guess' ? session.canvas : undefined,
    serverNow: Date.now(),
  };
}

export type { GameType };
