import { CoupleModel } from '../modules/couples/couple.model';
import { GameType } from '../modules/games/engines';
import { listOpenSessions, sessionSummary } from '../modules/games/gameSession.service';
import { MusicRoomModel } from '../modules/music/musicRoom.model';
import { WatchRoomModel } from '../modules/watch-rooms/watchRoom.model';
import { logger } from '../utils/logger';
import { coupleRoom, getIo } from './io';
import { ConnectionState, presence } from './presence.registry';

type Activity =
  | { kind: 'playing'; gameType: GameType; sessionId: string }
  | { kind: 'listening' }
  | { kind: 'watching' };

interface MemberDoc {
  _id: unknown;
  displayName: string;
  avatarUrl?: string;
  lastSeen?: Date;
}

export interface LiveMember {
  userId: string;
  displayName: string;
  avatarUrl: string;
  connection: ConnectionState;
  lastSeen: Date | null;
  isTyping: boolean;
  activity: Activity | null;
}

/** The single source of truth behind every status the app shows about the couple. */
export async function buildLiveState(coupleId: string) {
  const [couple, sessions, music, video] = await Promise.all([
    CoupleModel.findById(coupleId).populate<{ members: MemberDoc[] }>('members', 'displayName avatarUrl lastSeen').lean(),
    listOpenSessions(coupleId),
    MusicRoomModel.findOne({ coupleId }).lean(),
    WatchRoomModel.findOne({ coupleId, status: 'active' }).sort({ createdAt: -1 }).lean(),
  ]);
  if (!couple || couple.status !== 'active') return null;

  const activityOf = (userId: string): Activity | null => {
    const openGame = presence.openGameOf(userId);
    const session = sessions.find((item) => String(item._id) === openGame && item.status === 'active');
    if (session) return { kind: 'playing', gameType: session.gameType, sessionId: String(session._id) };
    if (presence.isInLounge(userId)) {
      if (video?.isPlaying) return { kind: 'watching' };
      if (music?.isPlaying) return { kind: 'listening' };
    }
    return null;
  };

  const members: LiveMember[] = couple.members.map((member) => {
    const userId = String(member._id);
    const connection = presence.stateOf(userId);
    return {
      userId,
      displayName: member.displayName,
      avatarUrl: member.avatarUrl ?? '',
      connection,
      lastSeen: member.lastSeen ?? null,
      isTyping: presence.isTyping(userId),
      activity: connection === 'online' ? activityOf(userId) : null,
    };
  });

  const [a, b] = members.map((member) => member.activity);
  const sameThing =
    a && b && a.kind === b.kind && (a.kind !== 'playing' || a.sessionId === (b as typeof a).sessionId);

  return {
    coupleId,
    serverNow: Date.now(),
    members,
    together: sameThing ? a : null,
    games: sessions.map(sessionSummary),
    media: {
      music: music
        ? {
            isPlaying: music.isPlaying,
            track: music.currentTrack?.title ?? '',
            uri: music.currentTrack?.uri ?? null,
            artworkUrl: music.currentTrack?.artworkUrl ?? null,
            since: music.lastSyncedAt,
            positionSec: music.positionSec,
          }
        : null,
      video: video
        ? {
            isPlaying: video.isPlaying,
            url: video.videoUrl,
            title: video.title,
            since: video.lastSyncedAt,
            positionSec: video.positionSec,
          }
        : null,
    },
  };
}

const pending = new Map<string, NodeJS.Timeout>();
/** One at a time per couple, so an older picture can never arrive after a newer one. */
const sending = new Map<string, Promise<void>>();

async function sendLiveState(coupleId: string): Promise<void> {
  try {
    const state = await buildLiveState(coupleId);
    if (state) getIo()?.to(coupleRoom(coupleId)).emit('live:state', state);
  } catch (error) {
    logger.error('Could not broadcast live state', error);
  }
}

/** Coalesces bursts (connect, join and move often land together) into one broadcast. */
export function broadcastLiveState(coupleId: string | undefined): void {
  if (!coupleId || pending.has(coupleId)) return;
  pending.set(
    coupleId,
    setTimeout(() => {
      pending.delete(coupleId);
      const turn = (sending.get(coupleId) ?? Promise.resolve()).then(() => sendLiveState(coupleId));
      sending.set(coupleId, turn);
      turn.finally(() => sending.get(coupleId) === turn && sending.delete(coupleId));
    }, 40),
  );
}
