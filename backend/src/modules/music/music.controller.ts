import { NextFunction, Response } from 'express';
import { env } from '../../config/env';
import { AuthenticatedRequest } from '../../types/express';
import { MusicRoomModel } from './musicRoom.model';

const DEMO_TRACKS = [
  {
    id: 'demo-1',
    title: 'Moonlight Serenade',
    artist: 'Together Acoustics',
    artworkUrl: 'https://picsum.photos/seed/moonlight/300/300',
    durationSec: 215,
    source: 'demo' as const,
  },
  {
    id: 'demo-2',
    title: 'Across The Miles',
    artist: 'Luna & Sol',
    artworkUrl: 'https://picsum.photos/seed/miles/300/300',
    durationSec: 198,
    source: 'demo' as const,
  },
  {
    id: 'demo-3',
    title: 'Lavender Skies',
    artist: 'Velvet Heart',
    artworkUrl: 'https://picsum.photos/seed/lavender/300/300',
    durationSec: 240,
    source: 'demo' as const,
  },
];

export async function getMusicRoom(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    let room = await MusicRoomModel.findOne({ coupleId: req.user!.coupleId });
    if (!room) {
      room = await MusicRoomModel.create({
        coupleId: req.user!.coupleId,
        currentTrack: DEMO_TRACKS[0],
        isPlaying: false,
        positionSec: 0,
      });
    }
    res.json({
      success: true,
      data: {
        room,
        providerConfigured: Boolean(env.spotify.clientId && env.spotify.clientSecret),
        demoCatalog: DEMO_TRACKS,
      },
    });
  } catch (error) {
    next(error);
  }
}
