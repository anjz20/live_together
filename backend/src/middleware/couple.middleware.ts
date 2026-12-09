import { NextFunction, Response } from 'express';
import { CoupleModel } from '../modules/couples/couple.model';
import { AuthenticatedRequest } from '../types/express';
import { AppError } from '../utils/appError';

export async function requireActiveCouple(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user?.userId) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }

    const couple = await CoupleModel.findOne({
      members: req.user.userId,
      status: 'active',
    }).lean();

    if (!couple) {
      return next(new AppError('Active couple membership required', 403, 'COUPLE_REQUIRED'));
    }

    req.user.coupleId = couple._id.toString();
    next();
  } catch (error) {
    next(error);
  }
}
