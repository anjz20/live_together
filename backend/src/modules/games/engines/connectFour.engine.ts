import { GameEngine, GameRuleError, otherPlayer, requireInt, requireTurn } from './types';

export const C4_ROWS = 6;
export const C4_COLS = 7;

export interface ConnectFourState {
  /** Row-major, row 0 at the top. Holds the owner's user id. */
  board: (string | null)[];
  colors: Record<string, 'rose' | 'violet'>;
  turnUserId: string;
  winner: string | null;
  winningCells: number[] | null;
  isDraw: boolean;
  lastMove: number | null;
  turnCount: number;
}

const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];

function findLine(board: (string | null)[], from: number, owner: string): number[] | null {
  const row = Math.floor(from / C4_COLS);
  const col = from % C4_COLS;
  for (const [dr, dc] of DIRECTIONS) {
    const cells = [from];
    for (const sign of [1, -1]) {
      let r = row + dr * sign;
      let c = col + dc * sign;
      while (r >= 0 && r < C4_ROWS && c >= 0 && c < C4_COLS && board[r * C4_COLS + c] === owner) {
        cells.push(r * C4_COLS + c);
        r += dr * sign;
        c += dc * sign;
      }
    }
    if (cells.length >= 4) return cells.sort((a, b) => a - b);
  }
  return null;
}

export const connectFourEngine: GameEngine<ConnectFourState> = {
  type: 'connect_four',
  strictVersion: true,

  create({ players, firstPlayer }) {
    const first = players[firstPlayer];
    return {
      board: Array(C4_ROWS * C4_COLS).fill(null),
      colors: { [first]: 'rose', [otherPlayer(players, first)]: 'violet' },
      turnUserId: first,
      winner: null,
      winningCells: null,
      isDraw: false,
      lastMove: null,
      turnCount: 0,
    };
  },

  apply(state, userId, action, { players }) {
    if (action.type !== 'drop') throw new GameRuleError('Unknown move', 'INVALID_INPUT');
    requireTurn(state.turnUserId, userId);
    const col = requireInt(action.column, 0, C4_COLS - 1, 'column');

    let row = C4_ROWS - 1;
    while (row >= 0 && state.board[row * C4_COLS + col]) row -= 1;
    if (row < 0) throw new GameRuleError('That column is full');

    const cell = row * C4_COLS + col;
    const board = [...state.board];
    board[cell] = userId;
    const winningCells = findLine(board, cell, userId);

    return {
      ...state,
      board,
      winningCells,
      winner: winningCells ? userId : null,
      isDraw: !winningCells && board.every(Boolean),
      lastMove: cell,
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
  onTimeout: (state, { players }) => ({
    ...state,
    turnUserId: otherPlayer(players, state.turnUserId),
    turnCount: state.turnCount + 1,
  }),
};
