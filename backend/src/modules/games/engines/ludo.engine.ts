import { GameEngine, GameRuleError, otherPlayer, Players, requireInt, requireTurn } from './types';

/**
 * Two-player Ludo. A token's position is relative to its owner:
 *   0        in the yard
 *   1..51    on the shared 52-cell track
 *   52..56   in the owner's private home column
 *   57       home
 */
export const LUDO_HOME = 57;
export const LUDO_LAST_TRACK = 51;
const TRACK_LENGTH = 52;
/** The two seats start on opposite sides of the board. */
const START_OFFSET = { rose: 0, violet: 26 } as const;
/** Start squares and star squares, as absolute track cells. */
export const LUDO_SAFE_CELLS = [0, 8, 13, 21, 26, 34, 39, 47];

export type LudoColor = keyof typeof START_OFFSET;

export interface LudoEvent {
  kind: 'move' | 'capture' | 'home' | 'no_move' | 'three_sixes' | 'timeout';
  userId: string;
  token?: number;
  from?: number;
  to?: number;
  capturedToken?: number;
}

export interface LudoState {
  colors: Record<string, LudoColor>;
  tokens: Record<string, number[]>;
  turnUserId: string;
  phase: 'roll' | 'move';
  dice: number | null;
  /** Survives the turn change so both phones can show the roll that was just played. */
  lastRoll: { userId: string; value: number; id: number } | null;
  movable: number[];
  sixStreak: number;
  lastEvent: LudoEvent | null;
  winner: string | null;
  turnCount: number;
}

export function absoluteCell(color: LudoColor, position: number): number | null {
  if (position < 1 || position > LUDO_LAST_TRACK) return null;
  return (START_OFFSET[color] + position - 1) % TRACK_LENGTH;
}

function movableTokens(tokens: number[], dice: number): number[] {
  return tokens.flatMap((position, index) => {
    if (position === LUDO_HOME) return [];
    if (position === 0) return dice === 6 ? [index] : [];
    return position + dice <= LUDO_HOME ? [index] : [];
  });
}

function passTurn(state: LudoState, players: Players, event: LudoEvent | null): LudoState {
  return {
    ...state,
    turnUserId: otherPlayer(players, state.turnUserId),
    phase: 'roll',
    dice: null,
    movable: [],
    sixStreak: 0,
    lastEvent: event,
    turnCount: state.turnCount + 1,
  };
}

export const ludoEngine: GameEngine<LudoState> = {
  type: 'ludo',
  strictVersion: true,

  create({ players, firstPlayer }) {
    const first = players[firstPlayer];
    const second = otherPlayer(players, first);
    return {
      colors: { [first]: 'rose', [second]: 'violet' },
      tokens: { [first]: [0, 0, 0, 0], [second]: [0, 0, 0, 0] },
      turnUserId: first,
      phase: 'roll',
      dice: null,
      lastRoll: null,
      movable: [],
      sixStreak: 0,
      lastEvent: null,
      winner: null,
      turnCount: 0,
    };
  },

  apply(state, userId, action, { players, randomInt }) {
    requireTurn(state.turnUserId, userId);

    if (action.type === 'roll') {
      if (state.phase !== 'roll') throw new GameRuleError('Move a token first');
      const value = randomInt(6) + 1;
      const rolled: LudoState = {
        ...state,
        lastRoll: { userId, value, id: (state.lastRoll?.id ?? 0) + 1 },
        lastEvent: null,
      };
      const sixStreak = value === 6 ? state.sixStreak + 1 : 0;
      if (sixStreak === 3) return passTurn(rolled, players, { kind: 'three_sixes', userId });

      const movable = movableTokens(state.tokens[userId], value);
      if (movable.length === 0) return passTurn(rolled, players, { kind: 'no_move', userId });
      return { ...rolled, phase: 'move', dice: value, movable, sixStreak, turnCount: state.turnCount + 1 };
    }

    if (action.type === 'move') {
      if (state.phase !== 'move' || !state.dice) throw new GameRuleError('Roll the dice first');
      const token = requireInt(action.token, 0, 3, 'token');
      if (!state.movable.includes(token)) throw new GameRuleError("That token can't move");

      const partner = otherPlayer(players, userId);
      const from = state.tokens[userId][token];
      const to = from === 0 ? 1 : from + state.dice;
      const mine = [...state.tokens[userId]];
      mine[token] = to;

      let theirs = state.tokens[partner];
      let event: LudoEvent = { kind: to === LUDO_HOME ? 'home' : 'move', userId, token, from, to };
      const landed = absoluteCell(state.colors[userId], to);
      if (landed !== null && !LUDO_SAFE_CELLS.includes(landed)) {
        const hit = theirs.findIndex((position) => absoluteCell(state.colors[partner], position) === landed);
        if (hit >= 0) {
          theirs = theirs.map((position, index) => (index === hit ? 0 : position));
          event = { ...event, kind: 'capture', capturedToken: hit };
        }
      }

      const next: LudoState = {
        ...state,
        tokens: { [userId]: mine, [partner]: theirs },
        dice: null,
        movable: [],
        lastEvent: event,
        turnCount: state.turnCount + 1,
      };
      if (mine.every((position) => position === LUDO_HOME)) return { ...next, phase: 'roll', winner: userId };

      const extraTurn = state.dice === 6 || event.kind === 'capture' || event.kind === 'home';
      if (extraTurn) return { ...next, phase: 'roll' };
      return { ...passTurn(next, players, event), turnCount: next.turnCount };
    }

    throw new GameRuleError('Unknown move', 'INVALID_INPUT');
  },

  waitingOn: (state) => (state.winner ? [] : [state.turnUserId]),
  outcome: (state) => (state.winner ? { winnerUserId: state.winner, isDraw: false } : null),
  scores: (state, players) => ({
    [players[0]]: state.tokens[players[0]].filter((p) => p === LUDO_HOME).length,
    [players[1]]: state.tokens[players[1]].filter((p) => p === LUDO_HOME).length,
  }),
  view: (state) => ({ ...state }),
  timerMs: () => 45_000,
  timerKey: (state) => `turn-${state.turnCount}`,
  onTimeout: (state, { players }) => passTurn(state, players, { kind: 'timeout', userId: state.turnUserId }),
};
