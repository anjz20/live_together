import { CoupleModel } from '../couples/couple.model';
import { GameMoveModel } from './gameMove.model';
import { GameSessionModel } from './gameSession.model';

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export async function createOrRestoreTicTacToe(coupleId: string, userId: string) {
  const existing = await GameSessionModel.findOne({
    coupleId,
    gameType: 'tic_tac_toe',
    status: 'active',
  });
  if (existing) return existing;

  const couple = await CoupleModel.findById(coupleId).lean();
  if (!couple || !couple.members.some((m) => m.toString() === userId)) {
    throw new Error('Unauthorized couple access');
  }

  const members = couple.members.map((m) => m.toString());
  const firstIdx = Math.random() < 0.5 ? 0 : 1;
  const xPlayer = members[firstIdx] || userId;
  const oPlayer = members[1 - firstIdx] || userId;

  return GameSessionModel.create({
    coupleId,
    gameType: 'tic_tac_toe',
    status: 'active',
    currentTurnUserId: xPlayer,
    state: {
      board: Array(9).fill(null),
      players: { X: xPlayer, O: oPlayer },
      turnSymbol: 'X',
      winner: null,
      isDraw: false,
    },
  });
}

export async function makeTicTacToeMove(sessionId: string, coupleId: string, userId: string, index: number) {
  if (typeof index !== 'number' || index < 0 || index > 8) {
    throw new Error('Invalid cell index');
  }

  const session = await GameSessionModel.findOne({ _id: sessionId, coupleId, gameType: 'tic_tac_toe' });
  if (!session) throw new Error('Game session not found');
  if (session.status !== 'active') throw new Error('Game is already completed');

  const state = session.state as {
    board: (string | null)[];
    players: { X: string; O: string };
    turnSymbol: 'X' | 'O';
    winner: string | null;
    isDraw: boolean;
  };

  if (session.currentTurnUserId?.toString() !== userId) {
    throw new Error('Not your turn');
  }
  if (state.board[index] !== null) {
    throw new Error('Cell is already occupied');
  }

  const symbol = state.turnSymbol;
  state.board[index] = symbol;

  let winnerSymbol: string | null = null;
  for (const [a, b, c] of WIN_LINES) {
    if (state.board[a] && state.board[a] === state.board[b] && state.board[a] === state.board[c]) {
      winnerSymbol = state.board[a];
      break;
    }
  }

  const isDraw = !winnerSymbol && state.board.every(Boolean);
  if (winnerSymbol) {
    state.winner = winnerSymbol;
    session.status = 'completed';
    session.winnerUserId = userId as never;
  } else if (isDraw) {
    state.isDraw = true;
    session.isDraw = true;
    session.status = 'completed';
  } else {
    state.turnSymbol = symbol === 'X' ? 'O' : 'X';
    session.currentTurnUserId = (state.turnSymbol === 'X' ? state.players.X : state.players.O) as never;
  }

  session.state = state;
  session.markModified('state');
  await session.save();

  await GameMoveModel.create({
    sessionId: session._id,
    coupleId,
    playerId: userId,
    moveType: 'tic_tac_toe_move',
    payload: { index, symbol },
  });

  return session;
}

export async function rematchTicTacToe(sessionId: string, coupleId: string, userId: string) {
  const prev = await GameSessionModel.findOne({ _id: sessionId, coupleId, gameType: 'tic_tac_toe' });
  if (prev && prev.status === 'active') {
    prev.status = 'abandoned';
    await prev.save();
  }
  return createOrRestoreTicTacToe(coupleId, userId);
}
