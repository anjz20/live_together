import { PREVIEW_USER_ID } from '../services/session';
import { PartnerConnection } from '../types/realtime';
import { useAppSelector } from './useAppStore';

export interface Person {
  id: string;
  name: string;
  avatarUrl?: string;
}

/** Both people, with the partner's presence exactly as the server last reported it. */
export function useCouple() {
  const user = useAppSelector((s) => s.auth.user);
  const partner = useAppSelector((s) => s.couple.partner);
  const connection = useAppSelector((s) => s.live.connection);
  const live = useAppSelector((s) => s.live.state);

  const myId = user?.id ?? '';
  const liveMe = live?.members.find((member) => member.userId === myId);
  const livePartner = live?.members.find((member) => member.userId !== myId);

  // While this phone is disconnected it cannot know whether the partner is online, so it does not claim to.
  const partnerConnection: PartnerConnection =
    connection === 'connected' ? livePartner?.connection ?? 'offline' : connection === 'idle' ? 'offline' : 'reconnecting';

  const me: Person = { id: myId, name: user?.displayName ?? 'You', avatarUrl: user?.avatarUrl || liveMe?.avatarUrl };
  const them: Person & { connection: PartnerConnection; lastSeen: string | null } = {
    id: livePartner?.userId ?? partner?._id ?? '',
    name: livePartner?.displayName || partner?.displayName || 'Your partner',
    avatarUrl: livePartner?.avatarUrl || partner?.avatarUrl,
    connection: partnerConnection,
    lastSeen: livePartner?.lastSeen ?? partner?.lastSeen ?? null,
  };

  return {
    me,
    partner: them,
    isPreview: myId === PREVIEW_USER_ID,
    connection,
    /** Null until the server has answered on the current connection. */
    live: connection === 'connected' ? live : null,
    partnerLive: connection === 'connected' ? livePartner : undefined,
  };
}
