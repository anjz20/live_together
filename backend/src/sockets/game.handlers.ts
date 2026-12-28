import { GameSessionData } from '../modules/games/gameSession.model';
import * as games from '../modules/games/gameSession.service';
import { NotificationModel } from '../modules/notifications/notification.model';
import { coupleRoom, getIo, userRoom } from '../realtime/io';
import { broadcastLiveState } from '../realtime/live.service';
import { presence } from '../realtime/presence.registry';
import { logger } from '../utils/logger';
import { HandlerContext, on } from './context';

const GAME_NAMES: Record<string, string> = {
  tic_tac_toe: 'Tic Tac Toe',
  ludo: 'Ludo',
  truth_or_dare: 'Truth or Dare',
  would_you_rather: 'Would You Rather',
  couple_quiz: 'Couple Quiz',
  who_knows_whom: 'Who Knows Whom Better',
  memory_match: 'Memory Match',
  connect_four: 'Connect Four',
  rock_paper_scissors: 'Rock Paper Scissors',
  draw_guess: 'Draw and Guess',
};

const timeouts = new Map<string, NodeJS.Timeout>();

function clearClock(sessionId: string): void {
  const existing = timeouts.get(sessionId);
  if (existing) clearTimeout(existing);
  timeouts.delete(sessionId);
}

function scheduleClock(session: GameSessionData): void {
  const sessionId = String(session._id);
  clearClock(sessionId);
  if (session.status !== 'active' || !session.timer?.endsAt) return;
  const { key, endsAt } = session.timer;
  timeouts.set(
    sessionId,
    setTimeout(async () => {
      timeouts.delete(sessionId);
      try {
        const coupleId = String(session.coupleId);
        const { session: next, changed } = await games.expireTimer(coupleId, sessionId, key);
        if (changed) publish(next);
      } catch (error) {
        logger.error('Game clock failed', error);
      }
    }, Math.max(0, endsAt.getTime() - Date.now()) + 60),
  );
}

/** Sends each partner their own view, since hidden cards, picks and words must never reach the other phone. */
export function publish(session: GameSessionData, event = 'game:state'): void {
  const io = getIo();
  for (const player of games.playersOf(session)) {
    const view = games.sessionView(session, player);
    io?.to(userRoom(player)).emit(event, event === 'game:state' ? view : { session: view });
  }
  scheduleClock(session);
  broadcastLiveState(String(session.coupleId));
}

export function announceInvite(session: GameSessionData, fromUserId: string): void {
  const coupleId = String(session.coupleId);
  const summary = games.sessionSummary(session);
  const partner = games.playersOf(session).find((id) => id !== fromUserId)!;
  getIo()?.to(userRoom(partner)).emit('game:invite-received', { fromUserId, ...summary });
  NotificationModel.create({
    userId: partner,
    coupleId,
    type: 'game',
    title: `${GAME_NAMES[session.gameType]} together?`,
    body: 'Your partner invited you to play.',
    data: { sessionId: summary.sessionId, gameType: session.gameType },
  }).catch((error) => logger.warn('Could not store game notification', error));
  broadcastLiveState(coupleId);
}

/** Called whenever someone opens or leaves a game, so its clock only runs while both are looking. */
export async function onGamePresenceChanged(coupleId: string, sessionId: string): Promise<void> {
  const changed = await games.syncTimerWithPresence(coupleId, sessionId);
  if (changed) publish(changed);
  else broadcastLiveState(coupleId);
}

export async function initializeGameClocks(): Promise<void> {
  games.setPresenceCheck((sessionId, players) => players.every((id) => presence.hasGameOpen(id, sessionId)));
  await games.pauseAllTimers();
}

export function registerGameHandlers(ctx: HandlerContext): void {
  const { socket, userId, requireCouple } = ctx;

  const invite = async ({ gameType }: { gameType?: unknown }) => {
    const coupleId = requireCouple();
    const { session, outcome } = await games.inviteOrResume(coupleId, userId, gameType);

    if (outcome === 'invited') announceInvite(session, userId);
    if (outcome === 'accepted') publish(session, 'game:invite-accepted');
    return { outcome, session: games.sessionView(session, userId) };
  };

  on(ctx, 'game:invite', invite);
  on(ctx, 'game:create', invite);

  on(ctx, 'game:invite-accept', async (payload) => {
    const session = await games.acceptInvite(requireCouple(), userId, payload);
    publish(session, 'game:invite-accepted');
    return { session: games.sessionView(session, userId) };
  });

  const closeInvite = async (payload: { sessionId?: unknown; gameType?: unknown }) => {
    const coupleId = requireCouple();
    const { session, withdrawn } = await games.closeInvite(coupleId, userId, payload);
    socket.to(coupleRoom(coupleId)).emit(withdrawn ? 'game:invite-cancelled' : 'game:invite-rejected', {
      byUserId: userId,
      sessionId: String(session._id),
      gameType: session.gameType,
    });
    broadcastLiveState(coupleId);
  };
  on(ctx, 'game:invite-reject', closeInvite);
  on(ctx, 'game:invite-cancel', closeInvite);

  /** Opening a game screen, and returning to it after a dropped connection. */
  on(ctx, 'game:join', async ({ sessionId }) => {
    const coupleId = requireCouple();
    const session = await games.findSession(coupleId, sessionId);
    const id = String(session._id);
    const previous = presence.gamesOpenOn(socket.id).filter((open) => open !== id);
    presence.openGame(socket.id, id);
    for (const open of previous) await onGamePresenceChanged(coupleId, open).catch(() => undefined);
    await onGamePresenceChanged(coupleId, id);
    return { session: games.sessionView(await games.findSession(coupleId, id), userId) };
  });

  on(ctx, 'game:leave', async ({ sessionId }) => {
    const coupleId = requireCouple();
    presence.closeGame(socket.id, String(sessionId));
    await onGamePresenceChanged(coupleId, String(sessionId));
  });

  on(
    ctx,
    'game:move',
    async (payload) => {
      const { session, changed } = await games.makeMove(requireCouple(), userId, payload);
      if (changed) publish(session);
      return { session: games.sessionView(session, userId) };
    },
    // A rejected move carries the real board back, so the phone corrects itself at once.
    async ({ sessionId }) => ({ session: games.sessionView(await games.findSession(requireCouple(), sessionId), userId) }),
  );

  // Kept for app versions that still use the original Tic Tac Toe event.
  on(ctx, 'game:ttt:move', async ({ sessionId, index }) => {
    const { session, changed } = await games.makeMove(requireCouple(), userId, { sessionId, action: { type: 'place', index } });
    if (changed) publish(session);
    return { session: games.sessionView(session, userId) };
  });

  on(ctx, 'game:rematch', async ({ sessionId }) => {
    const coupleId = requireCouple();
    const { session, started } = await games.voteRematch(coupleId, userId, sessionId);
    if (started) {
      publish(started, 'game:rematch-accepted');
      return { started: true, session: games.sessionView(started, userId) };
    }
    publish(session);
    socket.to(coupleRoom(coupleId)).emit('game:rematch-requested', {
      byUserId: userId,
      sessionId: String(session._id),
      gameType: session.gameType,
    });
    return { started: false, session: games.sessionView(session, userId) };
  });

  on(ctx, 'game:end', async ({ sessionId }) => {
    const session = await games.endGame(requireCouple(), userId, sessionId);
    presence.closeGame(socket.id, String(session._id));
    clearClock(String(session._id));
    publish(session);
    socket.to(coupleRoom(String(session.coupleId))).emit('game:ended', {
      byUserId: userId,
      sessionId: String(session._id),
      gameType: session.gameType,
    });
  });

  /** Ink while the finger is still moving: relayed at once, stored only when the stroke is finished. */
  let drawing: { sessionId: string; allowedUntil: number } | null = null;
  on(ctx, 'game:draw', async ({ sessionId, stroke, done }) => {
    const coupleId = requireCouple();
    const clean = games.parseStroke(stroke);
    if (done) {
      const saved = await games.saveStroke(coupleId, userId, sessionId, clean);
      if (saved) socket.to(coupleRoom(coupleId)).emit('game:draw', { sessionId, stroke: clean, done: true });
      return { saved };
    }
    if (drawing?.sessionId !== sessionId || drawing!.allowedUntil < Date.now()) {
      if (!(await games.canDraw(coupleId, userId, sessionId))) return;
      drawing = { sessionId, allowedUntil: Date.now() + 1500 };
    }
    socket.to(coupleRoom(coupleId)).volatile.emit('game:draw', { sessionId, stroke: clean, done: false });
  });
}

