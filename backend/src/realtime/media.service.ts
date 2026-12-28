import { MusicRoomModel } from '../modules/music/musicRoom.model';
import { WatchRoomModel } from '../modules/watch-rooms/watchRoom.model';
import { AppError } from '../utils/appError';
import { logger } from '../utils/logger';
import { broadcastLiveState } from './live.service';
import { presence } from './presence.registry';

const RECENT_LIMIT = 12;

/** What a phone asks the shared player to do. */
export interface PlaybackCommand {
  playing: boolean;
  /** Empty means "keep what is loaded". */
  source: string;
  title: string;
  artworkUrl: string;
  positionSec: number;
}

/** Accepts every form YouTube shares: watch, youtu.be, shorts, live and embed links. */
export function youtubeId(link: string): string | null {
  const match =
    /^https?:\/\/(?:(?:www|m|music)\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(link);
  return match?.[1] ?? null;
}

/** Turns a Spotify link or URI into the one form the player loads. */
export function spotifyUri(link: string): string | null {
  const match =
    /^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{22})(?![A-Za-z0-9])/.exec(link) ??
    /^spotify:(track|album|playlist|episode|show|artist):([A-Za-z0-9]{22})$/.exec(link);
  return match ? `spotify:${match[1]}:${match[2]}` : null;
}

/** A player keeps moving between updates, so its position is the last known one plus the time since. */
function positionNow(room: { isPlaying: boolean; positionSec: number; lastSyncedAt: Date }): number {
  return room.positionSec + (room.isPlaying ? (Date.now() - room.lastSyncedAt.getTime()) / 1000 : 0);
}

async function pause(room: { isPlaying: boolean; positionSec: number; lastSyncedAt: Date; save(): Promise<unknown> } | null): Promise<void> {
  if (!room?.isPlaying) return;
  room.positionSec = positionNow(room);
  room.isPlaying = false;
  room.lastSyncedAt = new Date();
  await room.save();
}

const activeVideo = (coupleId: string) => WatchRoomModel.findOne({ coupleId, status: 'active' }).sort({ createdAt: -1 });

export async function controlVideo(coupleId: string, userId: string, command: PlaybackCommand): Promise<void> {
  const id = command.source ? youtubeId(command.source) : null;
  if (command.source && !id) throw new AppError('That is not a YouTube video link', 400, 'INVALID_LINK');
  const videoUrl = id && `https://www.youtube.com/watch?v=${id}`;

  const current = await activeVideo(coupleId);
  // One thing plays at a time, and the song stops first so no phone ever hears both.
  if (command.playing && (videoUrl || current)) await pause(await MusicRoomModel.findOne({ coupleId }));
  if (videoUrl && current?.videoUrl !== videoUrl) {
    // Every video gets its own room, so finished ones become the couple's history.
    await WatchRoomModel.updateMany({ coupleId, status: 'active' }, { status: 'ended', isPlaying: false });
    await WatchRoomModel.create({
      coupleId,
      hostUserId: userId,
      title: command.title || 'YouTube video',
      videoUrl,
      sourceType: 'authorized',
      isPlaying: command.playing,
      positionSec: command.positionSec,
    });
  } else if (current) {
    current.isPlaying = command.playing;
    current.positionSec = command.positionSec;
    current.lastSyncedAt = new Date();
    await current.save();
  }
}

export async function controlMusic(coupleId: string, command: PlaybackCommand): Promise<void> {
  const uri = command.source ? spotifyUri(command.source) : null;
  if (/^(https?:|spotify:)/.test(command.source) && !uri) throw new AppError('That is not a Spotify link', 400, 'INVALID_LINK');

  const room = (await MusicRoomModel.findOne({ coupleId })) ?? new MusicRoomModel({ coupleId });
  const title = command.title || (uri ? 'Spotify' : command.source);
  const isNew = Boolean(command.source) && (uri ? room.currentTrack?.uri !== uri : room.currentTrack?.title !== title);
  if (isNew) {
    room.currentTrack = {
      id: uri ?? title,
      title,
      artist: '',
      artworkUrl: command.artworkUrl || undefined,
      durationSec: 0,
      source: uri ? 'spotify' : 'demo',
      uri: uri ?? undefined,
    };
    if (uri) {
      const entry = { id: uri, title, artist: '', artworkUrl: command.artworkUrl || undefined, playedAt: new Date() };
      room.recentlyPlayed = [entry, ...room.recentlyPlayed.filter((item) => item.id !== uri)].slice(0, RECENT_LIMIT);
    }
  }
  if (command.playing) await pause(await activeVideo(coupleId));
  room.isPlaying = command.playing;
  room.positionSec = command.positionSec;
  room.lastSyncedAt = new Date();
  await room.save();
}

/** The last videos the couple watched, newest first and without repeats. */
export async function recentVideos(coupleId: string) {
  const rooms = await WatchRoomModel.find({ coupleId, videoUrl: /^https:\/\/www\.youtube\.com\// })
    .sort({ createdAt: -1 })
    .limit(RECENT_LIMIT * 3)
    .select('videoUrl title createdAt')
    .lean();
  const seen = new Set<string>();
  return rooms.filter((room) => !seen.has(room.videoUrl) && seen.add(room.videoUrl)).slice(0, RECENT_LIMIT);
}

/** Pauses at the right moment once neither of them is listening any more, so it can be picked up from there. */
export async function settleMedia(coupleId: string | undefined): Promise<void> {
  if (!coupleId || presence.isLoungeInUse(coupleId)) return;
  try {
    const [music, video] = await Promise.all([MusicRoomModel.findOne({ coupleId }), activeVideo(coupleId)]);
    if (!music?.isPlaying && !video?.isPlaying) return;
    await Promise.all([pause(music), pause(video)]);
    broadcastLiveState(coupleId);
  } catch (error) {
    logger.error('Could not pause shared media', error);
  }
}

/** After a restart, phones get a moment to come back before anything left playing is paused. */
export function settleAfterRestart(): void {
  setTimeout(async () => {
    const [music, video] = await Promise.all([
      MusicRoomModel.distinct('coupleId', { isPlaying: true }),
      WatchRoomModel.distinct('coupleId', { status: 'active', isPlaying: true }),
    ]).catch(() => [[], []]);
    for (const coupleId of new Set([...music, ...video].map(String))) await settleMedia(coupleId);
  }, 20_000).unref();
}
