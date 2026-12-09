import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../../types/express';
import { WatchRoomModel } from './watchRoom.model';

export async function getActiveWatchRoom(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const room = await WatchRoomModel.findOne({ coupleId: req.user!.coupleId, status: 'active' }).sort({
      createdAt: -1,
    });
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
}

export async function createWatchRoom(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await WatchRoomModel.updateMany({ coupleId: req.user!.coupleId, status: 'active' }, { status: 'ended' });
    const room = await WatchRoomModel.create({
      coupleId: req.user!.coupleId,
      hostUserId: req.user!.userId,
      title: req.body.title || 'Movie Night Together',
      videoUrl:
        req.body.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      sourceType: req.body.sourceType || 'demo',
      scheduledFor: req.body.scheduledFor ? new Date(req.body.scheduledFor) : undefined,
    });
    res.status(201).json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
}
