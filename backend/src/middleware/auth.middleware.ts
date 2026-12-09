import { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthenticatedRequest, AuthUserPayload } from '../types/express';
import { AppError } from '../utils/appError';

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret) as AuthUserPayload;
    req.user = decoded;
    next();
  } catch {
    next(new AppError('Invalid or expired access token', 401, 'TOKEN_EXPIRED'));
  }
}
