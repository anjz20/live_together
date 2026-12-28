import { GAMES } from '../components/games/gameCatalog';
import { ConnectionPhase } from '../store/liveSlice';
import { LiveMember, LiveState, PartnerConnection } from '../types/realtime';
import { timeAgo } from './dates';

export type LiveMood = 'together' | 'online' | 'waiting' | 'reconnecting' | 'preview';

export interface LiveDescription {
  mood: LiveMood;
  title: string;
  detail: string;
}

interface Input {
  connection: ConnectionPhase;
  live: LiveState | null;
  partner: { name: string; connection: PartnerConnection; lastSeen: string | null };
  partnerLive?: LiveMember;
  myId: string;
}

/** Turns server state into words. Every sentence here is backed by something the server just said. */
export function describeLive({ connection, live, partner, partnerLive, myId }: Input): LiveDescription {
  if (connection === 'idle') {
    return { mood: 'preview', title: 'This is a preview.', detail: 'Sign in with your partner to be here together.' };
  }
  if (connection !== 'connected' || !live) {
    return { mood: 'reconnecting', title: 'Reconnecting your little world.', detail: 'Everything is saved. One moment.' };
  }
  if (partner.connection === 'reconnecting') {
    return { mood: 'reconnecting', title: `${partner.name} is reconnecting.`, detail: 'Their connection dropped for a moment.' };
  }
  if (partner.connection === 'offline') {
    const seen = timeAgo(partner.lastSeen);
    return { mood: 'waiting', title: 'Waiting for your partner.', detail: seen ? `${partner.name} was here ${seen}` : `${partner.name} isn't here yet` };
  }

  if (live.together?.kind === 'playing') {
    const { gameType, sessionId } = live.together;
    const waitingOn = live.games.find((game) => game.sessionId === sessionId)?.waitingOn ?? [];
    const waitingForPartner = waitingOn.length > 0 && !waitingOn.includes(myId);
    return {
      mood: 'together',
      title: waitingForPartner ? GAMES[gameType].waitingText : `You're playing ${GAMES[gameType].title}.`,
      detail: waitingForPartner ? `${GAMES[gameType].title} together` : waitingOn.includes(myId) ? "It's your move" : 'Side by side, right now',
    };
  }
  if (live.together?.kind === 'watching') return { mood: 'together', title: "You're watching together.", detail: 'Same scene, same moment' };
  if (live.together?.kind === 'listening') {
    return { mood: 'together', title: "You're listening together.", detail: live.media.music?.track || 'Same song, two hearts' };
  }

  if (partnerLive?.isTyping) return { mood: 'online', title: 'Your love is online.', detail: `${partner.name} is writing to you…` };
  const activity = partnerLive?.activity;
  if (activity?.kind === 'playing') {
    return { mood: 'online', title: 'Your love is online.', detail: `${partner.name} is in ${GAMES[activity.gameType].title}. Join in?` };
  }
  if (activity?.kind === 'watching') return { mood: 'online', title: 'Your love is online.', detail: `${partner.name} is watching. Join in?` };
  if (activity?.kind === 'listening') return { mood: 'online', title: 'Your love is online.', detail: `${partner.name} is listening. Join in?` };
  return { mood: 'online', title: "You're both connected.", detail: 'Your love is online.' };
}
