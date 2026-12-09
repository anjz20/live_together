import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../../types/express';
import { AppError } from '../../utils/appError';
import { PlaylistModel } from './playlist.model';

export async function listPlaylists(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const playlists = await PlaylistModel.find({ coupleId: req.user!.coupleId }).sort({ updatedAt: -1 });
    res.json({ success: true, data: playlists });
  } catch (error) {
    next(error);
  }
}

export async function createPlaylist(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const playlist = await PlaylistModel.create({
      coupleId: req.user!.coupleId,
      name: req.body.name,
      description: req.body.description,
      tracks: [],
    });
    res.status(201).json({ success: true, data: playlist });
  } catch (error) {
    next(error);
  }
}

export async function addTrack(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const playlist = await PlaylistModel.findOne({ _id: req.params.playlistId, coupleId: req.user!.coupleId });
    if (!playlist) return next(new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND'));

    playlist.tracks.push({ ...req.body, addedBy: req.user!.userId as never, addedAt: new Date() });
    await playlist.save();
    res.json({ success: true, data: playlist });
  } catch (error) {
    next(error);
  }
}

export async function removeTrack(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const playlist = await PlaylistModel.findOne({ _id: req.params.playlistId, coupleId: req.user!.coupleId });
    if (!playlist) return next(new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND'));

    playlist.tracks = playlist.tracks.filter((t) => t.id !== req.params.trackId);
    await playlist.save();
    res.json({ success: true, data: playlist });
  } catch (error) {
    next(error);
  }
}
