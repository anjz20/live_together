import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../../types/express';
import { AppError } from '../../utils/appError';
import { GameMoveModel } from './gameMove.model';
import { GameSessionModel, GameType } from './gameSession.model';

function initialGameState(gameType: GameType): Record<string, unknown> {
  switch (gameType) {
    case 'tic_tac_toe':
      return { board: Array(9).fill(null), symbols: {} };
    case 'ludo':
      return { positions: {}, lastDice: null, turnPhase: 'roll' };
    case 'truth_or_dare':
      return { category: 'romantic', currentPrompt: null, history: [] };
    case 'would_you_rather':
      return { questionIndex: 0, answers: {}, revealed: false };
    case 'couple_quiz':
    case 'who_knows_whom':
      return { questionIndex: 0, answers: {}, revealed: false };
    default:
      return {};
  }
}

export async function createOrResumeGame(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const gameType = req.body.gameType as GameType;
    const session = await GameSessionModel.create({
      coupleId: req.user!.coupleId,
      gameType,
      status: 'active',
      currentTurnUserId: req.user!.userId,
      state: initialGameState(gameType),
      scores: { [req.user!.userId]: 0 },
    });
    res.status(201).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
}

export async function getGameHistory(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const sessions = await GameSessionModel.find({ coupleId: req.user!.coupleId })
      .sort({ updatedAt: -1 })
      .limit(20)
      .lean();
    res.json({ success: true, data: sessions });
  } catch (error) {
    next(error);
  }
}

export async function getGameSession(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await GameSessionModel.findOne({
      _id: req.params.sessionId,
      coupleId: req.user!.coupleId,
    });
    if (!session) return next(new AppError('Game session not found', 404, 'GAME_NOT_FOUND'));
    const moves = await GameMoveModel.find({ sessionId: session._id }).sort({ createdAt: 1 }).lean();
    res.json({ success: true, data: { session, moves } });
  } catch (error) {
    next(error);
  }
}
