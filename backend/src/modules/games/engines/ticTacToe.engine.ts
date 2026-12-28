import { GameEngine, GameRuleError, otherPlayer, requireInt, requireTurn } from './types';

type Mark = 'X' | 'O';

export interface TicTacToeState {
  board: (Mark | null)[];
  /** Named `symbols` on the wire so both clients can label X and O without guessing. */
  symbols: Record<string, Mark>;
  turnUserId: string;
  winner: string | null;
  winningLine: number[] | null;
  isDraw: boolean;
  lastMove: number | null;
  turnCount: number;
}

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export const ticTacToeEngine: GameEngine<TicTacToeState> = {
  type: 'tic_tac_toe',
  strictVersion: true,

  create({ players, firstPlayer }) {
    const first = players[firstPlayer];
    return {
      board: Array(9).fill(null),
      symbols: { [first]: 'X', [otherPlayer(players, first)]: 'O' },
      turnUserId: first,
      winner: null,
      winningLine: null,
      isDraw: false,
      lastMove: null,
      turnCount: 0,
    };
  },

  apply(state, userId, action, { players }) {
    if (action.type !== 'place') throw new GameRuleError('Unknown move', 'INVALID_INPUT');
    requireTurn(state.turnUserId, userId);
    const index = requireInt(action.index, 0, 8, 'cell');
    if (state.board[index]) throw new GameRuleError('That spot is already taken');

    const board = [...state.board];
    board[index] = state.symbols[userId];
    const winningLine = LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]) ?? null;

    return {
      ...state,
      board,
      winningLine,
      winner: winningLine ? userId : null,
      isDraw: !winningLine && board.every(Boolean),
      lastMove: index,
      turnUserId: otherPlayer(players, userId),
      turnCount: state.turnCount + 1,
    };
  },

  waitingOn: (state) => (state.winner || state.isDraw ? [] : [state.turnUserId]),
  outcome: (state) =>
    state.winner || state.isDraw ? { winnerUserId: state.winner, isDraw: state.isDraw } : null,
  scores: (state, players) => ({
    [players[0]]: state.winner === players[0] ? 1 : 0,
    [players[1]]: state.winner === players[1] ? 1 : 0,
  }),
  view: (state) => ({ ...state }),
  timerMs: () => 45_000,
  timerKey: (state) => `turn-${state.turnCount}`,
  // Running out of time passes the turn. The server never plays a move on someone's behalf.
  onTimeout: (state, { players }) => ({
    ...state,
    turnUserId: otherPlayer(players, state.turnUserId),
    turnCount: state.turnCount + 1,
  }),
};
