import { NextFunction, Response } from 'express';
import { env } from '../../config/env';
import { AuthenticatedRequest } from '../../types/express';
import { CallModel } from './call.model';

export async function getIceServers(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const iceServers: Array<{ urls: string; username?: string; credential?: string }> = [
    { urls: env.webrtc.stunUrl },
  ];
  if (env.webrtc.turnUrl) {
    iceServers.push({
      urls: env.webrtc.turnUrl,
      username: env.webrtc.turnUsername,
      credential: env.webrtc.turnCredential,
    });
  }
  res.json({ success: true, data: { iceServers } });
}

export async function getCallHistory(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const calls = await CallModel.find({ coupleId: req.user!.coupleId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    res.json({ success: true, data: calls });
  } catch (error) {
    next(error);
  }
}
