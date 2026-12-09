import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../../types/express';
import { AppError } from '../../utils/appError';
import { MemoryModel } from './memory.model';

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
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl;
    if (!imageUrl) return next(new AppError('Image is required', 400, 'IMAGE_REQUIRED'));

    const memory = await MemoryModel.create({
      coupleId: req.user!.coupleId,
      authorId: req.user!.userId,
      title: req.body.title,
      caption: req.body.caption,
      imageUrl,
      album: req.body.album || 'Our Favorites',
      memoryDate: req.body.memoryDate ? new Date(req.body.memoryDate) : new Date(),
    });
    res.status(201).json({ success: true, data: memory });
  } catch (error) {
    next(error);
  }
}

export async function deleteMemory(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await MemoryModel.findOneAndDelete({ _id: req.params.memoryId, coupleId: req.user!.coupleId });
    res.json({ success: true, message: 'Memory deleted' });
  } catch (error) {
    next(error);
  }
}
