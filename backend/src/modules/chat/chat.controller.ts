import { NextFunction, Response } from 'express';
import { coupleRoom, getIo } from '../../realtime/io';
import { AuthenticatedRequest } from '../../types/express';
import { AppError } from '../../utils/appError';
import { MessageModel } from './message.model';

export async function getMessages(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10));
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '40'), 10)));
    const skip = (page - 1) * limit;

    const messages = await MessageModel.find({ coupleId: req.user!.coupleId, deletedAt: { $exists: false } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('replyTo', 'text type senderId')
      .lean();

    res.json({ success: true, data: messages.reverse(), page, limit });
  } catch (error) {
    next(error);
  }
}

export async function sendMessage(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const message = await MessageModel.create({
      coupleId: req.user!.coupleId,
      senderId: req.user!.userId,
      type: req.body.type || 'text',
      text: req.body.text,
      mediaUrl: req.body.mediaUrl,
      durationSec: req.body.durationSec,
      replyTo: req.body.replyTo,
    });
    getIo()?.to(coupleRoom(req.user!.coupleId!)).emit('chat:new', { ...message.toObject(), clientId: req.body.clientId });
    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
}

export async function uploadChatMedia(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) return next(new AppError('No media file uploaded', 400, 'NO_FILE'));
    res.status(201).json({ success: true, data: { mediaUrl: `/uploads/${req.file.filename}` } });
  } catch (error) {
    next(error);
  }
}

export async function reactToMessage(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const msg = await MessageModel.findOne({ _id: req.params.messageId, coupleId: req.user!.coupleId });
    if (!msg) return next(new AppError('Message not found', 404, 'MESSAGE_NOT_FOUND'));

    const existingIdx = msg.reactions.findIndex((r) => r.userId.toString() === req.user!.userId);
    if (existingIdx >= 0) {
      msg.reactions[existingIdx].emoji = req.body.emoji;
    } else {
      msg.reactions.push({ userId: req.user!.userId as never, emoji: req.body.emoji });
    }
    await msg.save();
    res.json({ success: true, data: msg });
  } catch (error) {
    next(error);
  }
}

export async function deleteMessage(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const msg = await MessageModel.findOne({
      _id: req.params.messageId,
      coupleId: req.user!.coupleId,
      senderId: req.user!.userId,
    });
    if (!msg) return next(new AppError('Message not found or not owned by you', 404, 'MESSAGE_NOT_FOUND'));
    msg.deletedAt = new Date();
    msg.text = 'This message was deleted';
    await msg.save();
    getIo()?.to(coupleRoom(req.user!.coupleId!)).emit('chat:deleted', { messageId: String(msg._id) });
    res.json({ success: true, data: msg });
  } catch (error) {
    next(error);
  }
}
