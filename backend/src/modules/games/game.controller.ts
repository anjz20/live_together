import { NextFunction, Response } from 'express';
import { announceInvite, publish } from '../../sockets/game.handlers';
import { AuthenticatedRequest } from '../../types/express';
import { AppError } from '../../utils/appError';
import { GameRuleError } from './engines';
import { GameMoveModel } from './gameMove.model';
import { GameSessionData, GameSessionModel } from './gameSession.model';
import * as games from './gameSession.service';

const toHttpError = (error: unknown) =>
  error instanceof GameRuleError ? new AppError(error.message, error.code === 'NOT_FOUND' ? 404 : 400, error.code) : error;

export async function createOrResumeGame(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId, coupleId } = req.user!;
    const { session, outcome } = await games.inviteOrResume(coupleId!, userId, req.body.gameType);
    if (outcome === 'invited') announceInvite(session, userId);
    if (outcome === 'accepted') publish(session, 'game:invite-accepted');
    res.status(outcome === 'invited' ? 201 : 200).json({ success: true, data: games.sessionView(session, userId) });
  } catch (error) {
    next(toHttpError(error));
  }
}

export async function getGameHistory(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const sessions = await GameSessionModel.find({ coupleId: req.user!.coupleId, status: 'completed' })
      .sort({ completedAt: -1 })
      .limit(20)
      .lean<GameSessionData[]>();
    res.json({
      success: true,
      data: sessions.map((session) => ({
        ...games.sessionSummary(session),
        winnerUserId: session.winnerUserId,
        isDraw: session.isDraw,
        cooperative: session.cooperative,
        completedAt: session.completedAt,
      })),
    });
  } catch (error) {
    next(error);
  }
}

export async function getGameSession(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await games.findSession(req.user!.coupleId!, String(req.params.sessionId));
    // The move log contains hidden picks, so it only opens up once the game is over.
    const moves =
      session.status === 'completed'
        ? await GameMoveModel.find({ sessionId: session._id }).sort({ createdAt: 1 }).lean()
        : [];
    res.json({ success: true, data: { session: games.sessionView(session, req.user!.userId), moves } });
  } catch (error) {
    next(toHttpError(error));
  }
}
