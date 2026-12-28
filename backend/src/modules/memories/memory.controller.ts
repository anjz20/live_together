import { NextFunction, Response } from 'express';
import { coupleRoom, getIo } from '../../realtime/io';
import { AuthenticatedRequest } from '../../types/express';
import { AppError } from '../../utils/appError';
import { MemoryModel } from './memory.model';

/** Lets the partner's scrapbook refresh the moment a page changes. */
function announce(req: AuthenticatedRequest): void {
  getIo()?.to(coupleRoom(req.user!.coupleId!)).emit('relationship:updated', { kind: 'memories', byUserId: req.user!.userId });
}

export async function listMemories(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const filter: Record<string, unknown> = { coupleId: req.user!.coupleId };
    if (req.query.album) filter.album = req.query.album;
    const memories = await MemoryModel.find(filter).sort({ memoryDate: -1 }).lean();
    res.json({ success: true, data: memories });
  } catch (error) {
    next(error);
  }
}

export async function createMemory(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!String(req.body.title ?? '').trim()) return next(new AppError('Give this memory a title', 400, 'TITLE_REQUIRED'));
    // A photo is welcome but not required: some moments only have words.
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl || '';

    const memory = await MemoryModel.create({
      coupleId: req.user!.coupleId,
      authorId: req.user!.userId,
      title: req.body.title,
      caption: req.body.caption,
      imageUrl,
      album: req.body.album || 'Our Favorites',
      memoryDate: req.body.memoryDate ? new Date(req.body.memoryDate) : new Date(),
    });
    announce(req);
    res.status(201).json({ success: true, data: memory });
  } catch (error) {
    next(error);
  }
}

export async function deleteMemory(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await MemoryModel.findOneAndDelete({ _id: req.params.memoryId, coupleId: req.user!.coupleId });
    announce(req);
    res.json({ success: true, message: 'Memory deleted' });
  } catch (error) {
    next(error);
  }
}
