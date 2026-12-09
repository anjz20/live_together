import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../../types/express';
import { NotificationModel } from './notification.model';

export async function listNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const notifications = await NotificationModel.find({ userId: req.user!.userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json({ success: true, data: notifications });
  } catch (error) {
    next(error);
  }
}

export async function markAllRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await NotificationModel.updateMany({ userId: req.user!.userId, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
}
