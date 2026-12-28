import { MusicRoomModel } from '../modules/music/musicRoom.model';
import { WatchRoomModel } from '../modules/watch-rooms/watchRoom.model';
import { coupleRoom } from '../realtime/io';
import { broadcastLiveState } from '../realtime/live.service';
import { presence } from '../realtime/presence.registry';
import { HandlerContext, on } from './context';

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const seconds = (value: unknown) => (typeof value === 'number' && value >= 0 ? value : 0);

export function registerMediaHandlers(ctx: HandlerContext): void {
  const { io, socket, userId, requireCouple } = ctx;

  /** The shared music and movie screen was opened or left. */
  on(ctx, 'media:lounge', ({ open }) => {
    presence.setLounge(socket.id, Boolean(open));
    broadcastLiveState(requireCouple());
  });

  on(ctx, 'media:music', async (payload) => {
    const coupleId = requireCouple();
    const playing = Boolean(payload.playing);
    const track = text(payload.track, 300);
    await MusicRoomModel.findOneAndUpdate(
      { coupleId },
      {
        isPlaying: playing,
        positionSec: seconds(payload.positionSec),
        lastSyncedAt: new Date(),
        ...(track ? { 'currentTrack.title': track } : {}),
      },
      { upsert: true },
    );
    socket.to(coupleRoom(coupleId)).emit('media:music', { playing, track, userId });
    broadcastLiveState(coupleId);
  });

  on(ctx, 'media:youtube', async (payload) => {
    const coupleId = requireCouple();
    const playing = Boolean(payload.playing);
    const url = text(payload.url, 500);
    const current = await WatchRoomModel.findOne({ coupleId, status: 'active' }).sort({ createdAt: -1 });
    if (current) {
      current.isPlaying = playing;
      current.positionSec = seconds(payload.positionSec);
      current.lastSyncedAt = new Date();
      if (url) current.videoUrl = url;
      await current.save();
    } else if (url) {
      await WatchRoomModel.create({ coupleId, hostUserId: userId, title: 'Movie night together', videoUrl: url, isPlaying: playing });
    }
    socket.to(coupleRoom(coupleId)).emit('media:youtube', { playing, url, userId });
    broadcastLiveState(coupleId);
  });

  on(ctx, 'music:sync', async (payload) => {
    const coupleId = requireCouple();
    const room = await MusicRoomModel.findOneAndUpdate(
      { coupleId },
      {
        isPlaying: Boolean(payload.isPlaying),
        positionSec: seconds(payload.positionSec),
        ...(payload.currentTrack ? { currentTrack: payload.currentTrack } : {}),
        lastSyncedAt: new Date(),
      },
      { new: true, upsert: true },
    );
    io.to(coupleRoom(coupleId)).emit('music:state', room);
    broadcastLiveState(coupleId);
  });

  on(ctx, 'watch:sync', async (payload) => {
    const coupleId = requireCouple();
    const room = await WatchRoomModel.findOneAndUpdate(
      { _id: payload.roomId, coupleId },
      { isPlaying: Boolean(payload.isPlaying), positionSec: seconds(payload.positionSec), lastSyncedAt: new Date() },
      { new: true },
    );
    if (room) io.to(coupleRoom(coupleId)).emit('watch:state', room);
    broadcastLiveState(coupleId);
  });

  on(ctx, 'watch:reaction', (emoji) => {
    if (typeof emoji === 'string' && emoji.length <= 16) {
      io.to(coupleRoom(requireCouple())).emit('watch:reaction', { userId, emoji });
    }
  });
}
