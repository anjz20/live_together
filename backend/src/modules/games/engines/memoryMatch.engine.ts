import {
  GameEngine, GameRuleError, otherPlayer, requireInt, requireTurn, shuffle, winnerByScore, zeroScores,
} from './types';

export const MEMORY_SYMBOLS = ['heart', 'rose', 'ring', 'letter', 'moon', 'star', 'cake', 'plane'] as const;

export interface MemoryMatchState {
  /** Never sent to clients directly: see `view`. */
  cards: string[];
  matchedBy: (string | null)[];
  /** First card of the current pair, face up. */
  open: number | null;
  /** The pair that was just turned. Stays visible until the next flip. */
  lastPair: { cards: [number, number]; matched: boolean; userId: string; id: number } | null;
  turnUserId: string;
  scores: Record<string, number>;
  turnCount: number;
}

export const memoryMatchEngine: GameEngine<MemoryMatchState> = {
  type: 'memory_match',
  strictVersion: false,

  create({ players, firstPlayer, randomInt }) {
    return {
      cards: shuffle([...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS], randomInt),
      matchedBy: Array(MEMORY_SYMBOLS.length * 2).fill(null),
      open: null,
      lastPair: null,
      turnUserId: players[firstPlayer],
      scores: zeroScores(players),
      turnCount: 0,
    };
  },

  apply(state, userId, action, { players }) {
    if (action.type !== 'flip') throw new GameRuleError('Unknown move', 'INVALID_INPUT');
    requireTurn(state.turnUserId, userId);
    const card = requireInt(action.card, 0, state.cards.length - 1, 'card');
    if (state.matchedBy[card]) throw new GameRuleError('That card is already matched');
    if (state.open === card) throw new GameRuleError('Pick a different card');

    if (state.open === null) return { ...state, open: card, lastPair: null };

    const matched = state.cards[state.open] === state.cards[card];
    const lastPair = {
      cards: [state.open, card] as [number, number],
      matched,
      userId,
      id: state.turnCount + 1,
    };
    if (!matched) {
      return {
        ...state,
        open: null,
        lastPair,
        turnUserId: otherPlayer(players, userId),
        turnCount: state.turnCount + 1,
      };
    }
    const first = state.open;
    return {
      ...state,
      open: null,
      lastPair,
      matchedBy: state.matchedBy.map((owner, index) => (index === first || index === card ? userId : owner)),
      scores: { ...state.scores, [userId]: state.scores[userId] + 1 },
      turnCount: state.turnCount + 1,
    };
  },

  waitingOn: (state) => (state.matchedBy.every(Boolean) ? [] : [state.turnUserId]),
  outcome: (state, players) => (state.matchedBy.every(Boolean) ? winnerByScore(state.scores, players) : null),
  scores: (state) => ({ ...state.scores }),
  view(state) {
    const visible = new Set<number>(state.lastPair ? state.lastPair.cards : []);
    if (state.open !== null) visible.add(state.open);
    const { cards, ...rest } = state;
    return {
      ...rest,
      cards: cards.map((symbol, index) => (state.matchedBy[index] || visible.has(index) ? symbol : null)),
    };
  },
  timerMs: () => 45_000,
  timerKey: (state) => `turn-${state.turnCount}`,
  onTimeout: (state, { players }) => ({
    ...state,
    open: null,
    lastPair: null,
    turnUserId: otherPlayer(players, state.turnUserId),
    turnCount: state.turnCount + 1,
  }),
};
