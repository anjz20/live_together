import { AppState } from 'react-native';
import { currentRoute } from '../navigation/navigationRef';
import { AppDispatch } from '../store';
import { callConnected, clearCall, setCall } from '../store/callSlice';
import { setPartnerPresence } from '../store/coupleSlice';
import { closeGame, receiveStroke, upsertGame } from '../store/gamesSlice';
import { resetLive, setConnection, setLiveState } from '../store/liveSlice';
import { GameSession, LiveState } from '../types/realtime';
import { haptic } from './haptics';
import { connectSocket, disconnectSocket, request } from './socket';
import { toast } from './toast';

interface Options {
  userId: string;
  dispatch: AppDispatch;
  partnerName: () => string;
  /** Whether this person still wants to hear about it while they are elsewhere in the app. */
  wants: (what: 'messages' | 'games') => boolean;
  onPaired: () => void;
  onUnpaired: () => void;
}

/**
 * The only place that listens for shared state. Everything the app says about the partner
 * comes through here from the server, so no screen has to guess.
 */
export function startRealtime({ userId, dispatch, partnerName, wants, onPaired, onUnpaired }: Options): () => void {
  dispatch(setConnection('connecting'));
  const socket = connectSocket();

  const applyLive = (live: LiveState) => {
    dispatch(setLiveState(live));
    const partner = live.members.find((member) => member.userId !== userId);
    if (partner) {
      dispatch(setPartnerPresence({ isOnline: partner.connection === 'online', lastSeen: partner.lastSeen ?? undefined }));
    }
  };
  const resync = async () => {
    const ack = await request('live:sync');
    if (ack.success && ack.live) applyLive(ack.live);
  };

  socket.on('connect', () => {
    dispatch(setConnection('connected'));
    resync();
  });
  socket.on('disconnect', () => dispatch(setConnection('reconnecting')));
  socket.on('connect_error', () => dispatch(setConnection('reconnecting')));

  socket.on('live:state', applyLive);
  socket.on('couple:paired', () => {
    haptic('heartbeat');
    onPaired();
    resync();
  });
  socket.on('couple:unpaired', () => {
    dispatch(setLiveState(null));
    onUnpaired();
  });

  socket.on('chat:new', (message: { senderId: string; type: string; text?: string }) => {
    if (message.senderId === userId || !wants('messages') || currentRoute() === 'Chat') return;
    toast(`${partnerName()}: ${message.text || (message.type === 'image' ? 'sent a photo' : 'sent a message')}`, 'love');
  });

  const onSession = ({ session }: { session: GameSession }) => dispatch(upsertGame(session));
  socket.on('game:state', (session: GameSession) => dispatch(upsertGame(session)));
  socket.on('game:invite-accepted', onSession);
  socket.on('game:rematch-accepted', onSession);
  socket.on('game:draw', (data) => dispatch(receiveStroke(data)));
  socket.on('game:invite-received', () => wants('games') && haptic('heartbeat'));
  socket.on('game:invite-rejected', ({ sessionId }) => {
    dispatch(closeGame({ sessionId, status: 'declined' }));
    toast(`${partnerName()} can't play right now`);
  });
  socket.on('game:invite-cancelled', ({ sessionId }) => dispatch(closeGame({ sessionId, status: 'abandoned' })));
  socket.on('game:ended', () => toast(`${partnerName()} ended the game`));

  socket.on('call:incoming', ({ callId, type }) => {
    haptic('heartbeat');
    dispatch(setCall({ callId, type, phase: 'incoming', connectedAt: null }));
  });
  socket.on('call:answered', () => dispatch(callConnected(Date.now())));
  socket.on('call:ended', () => dispatch(clearCall()));

  if (socket.connected) resync();

  // Partners should only look online while they are actually here.
  const appState = AppState.addEventListener('change', (next) => {
    if (next === 'background') socket.disconnect();
    else if (next === 'active' && !socket.connected) socket.connect();
  });

  return () => {
    appState.remove();
    disconnectSocket();
    dispatch(resetLive());
  };
}
