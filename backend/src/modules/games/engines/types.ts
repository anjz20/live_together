/**
 * Every game is a pure state machine that only the server runs. Clients send intents ("place at 4");
 * the engine decides whether they are legal and what happens next.
 */

export const GAME_TYPES = [
  'tic_tac_toe',
  'ludo',
  'truth_or_dare',
  'would_you_rather',
  'couple_quiz',
  'who_knows_whom',
  'memory_match',
  'connect_four',
  'rock_paper_scissors',
  'draw_guess',
] as const;

export type GameType = (typeof GAME_TYPES)[number];

export function isGameType(value: unknown): value is GameType {
  return typeof value === 'string' && (GAME_TYPES as readonly string[]).includes(value);
}

export type Players = [string, string];

export interface GameContext {
  players: Players;
  /** Index into `players` of whoever opens the game. Alternates on every rematch. */
  firstPlayer: 0 | 1;
  /** Uniform integer in [0, max). Injected so tests are deterministic; production uses crypto. */
  randomInt: (max: number) => number;
  /** Time left on the current step's clock, for games that reward speed. */
  remainingMs?: number;
}

export interface GameAction {
  type: string;
  [key: string]: unknown;
}

export interface GameOutcome {
  winnerUserId: string | null;
  isDraw: boolean;
  /** Cooperative games have no loser: the couple is scored as a team. */
  cooperative?: boolean;
}

export interface GameEngine<S = any> {
  type: GameType;
  /**
   * Turn-based games reject a move made against an outdated board, so a double tap can never act twice.
   * Simultaneous games leave this off because the partner's answer legitimately changes the version.
   */
  strictVersion: boolean;
  create(ctx: GameContext): S;
  apply(state: S, userId: string, action: GameAction, ctx: GameContext): S;
  /** Players the game cannot continue without. Empty when nobody (or anybody) may act. */
  waitingOn(state: S, players: Players): string[];
  outcome(state: S, players: Players): GameOutcome | null;
  scores(state: S, players: Players): Record<string, number>;
  /** What one player is allowed to see. Hidden picks, cards and words are removed here. */
  view(state: S, userId: string, players: Players): Record<string, unknown>;
  /** Length of the current timed step, or null when untimed. */
  timerMs?(state: S): number | null;
  /** Changes whenever a new timed step begins, so the session knows when to restart the clock. */
  timerKey?(state: S): string;
  onTimeout?(state: S, ctx: GameContext): S;
}

export class GameRuleError extends Error {
  constructor(
    message: string,
    public readonly code: string = 'ILLEGAL_MOVE',
  ) {
    super(message);
    Object.setPrototypeOf(this, GameRuleError.prototype);
  }
}

export function otherPlayer(players: Players, userId: string): string {
  return players[0] === userId ? players[1] : players[0];
}

export function requireInt(value: unknown, min: number, max: number, label: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new GameRuleError(`Invalid ${label}`, 'INVALID_INPUT');
  }
  return value;
}

export function requireTurn(turnUserId: string, userId: string): void {
  if (turnUserId !== userId) throw new GameRuleError("It's your partner's turn", 'NOT_YOUR_TURN');
}

export function shuffle<T>(items: readonly T[], randomInt: GameContext['randomInt']): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function zeroScores(players: Players): Record<string, number> {
  return { [players[0]]: 0, [players[1]]: 0 };
}

export function winnerByScore(scores: Record<string, number>, players: Players): GameOutcome {
  const [a, b] = players;
  if (scores[a] === scores[b]) return { winnerUserId: null, isDraw: true };
  return { winnerUserId: scores[a] > scores[b] ? a : b, isDraw: false };
}
