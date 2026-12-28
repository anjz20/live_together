import { useIsFocused } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, errorMessage } from '../services/api';
import { haptic } from '../services/haptics';
import { Photo, postForm } from '../services/photos';
import { notify, request } from '../services/socket';
import { toast } from '../services/toast';
import { useAppSelector } from './useAppStore';
import { useCouple } from './useCouple';
import { useSocketEvent } from './useSocketEvent';

export interface ChatMessage {
  _id: string;
  clientId?: string;
  senderId: string;
  type: string;
  text?: string;
  mediaUrl?: string;
  replyTo?: string | { _id: string; text?: string; type: string; senderId: string } | null;
  reactions: { userId: string; emoji: string }[];
  readAt?: string;
  createdAt: string;
  /** Only on messages this phone has not had confirmed. */
  status?: 'sending' | 'failed';
  photo?: Photo;
}

const PAGE = 40;
const TYPING_EVERY_MS = 1500;
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

/** Newest first. A stored message replaces the bubble this phone drew while sending it. */
function merge(current: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  const known = new Map<string, ChatMessage>();
  const arrived = new Set(incoming.map((item) => item.clientId).filter(Boolean));
  for (const item of current) if (!(item.status && arrived.has(item.clientId))) known.set(item._id, item);
  for (const item of incoming) known.set(item._id, { ...known.get(item._id), ...item, status: undefined, photo: undefined });
  return [...known.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function useChat() {
  const { me, isPreview } = useCouple();
  const epoch = useAppSelector((s) => s.live.epoch);
  const focused = useIsFocused();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(!isPreview);
  const [error, setError] = useState<string | null>(null);
  const page = useRef(1);
  const atStart = useRef(false);
  const fetching = useRef(false);

  const load = useCallback(async (which: number) => {
    if (isPreview || fetching.current) return;
    fetching.current = true;
    try {
      const res = await api.get('/chat/messages', { params: { page: which, limit: PAGE } });
      const list: ChatMessage[] = res.data.data ?? [];
      if (list.length < PAGE) atStart.current = true;
      page.current = Math.max(page.current, which);
      setMessages((current) => merge(current, list));
      setError(null);
    } catch (err) {
      setError(errorMessage(err, 'Could not load your messages'));
    } finally {
      fetching.current = false;
      setLoading(false);
    }
  }, [isPreview]);

  // Again after every reconnect, for whatever arrived in between.
  useEffect(() => {
    load(1);
  }, [epoch, load]);

  useSocketEvent<ChatMessage>('chat:new', (message) => setMessages((current) => merge(current, [message])));
  useSocketEvent<ChatMessage>('chat:reacted', ({ _id, reactions }) =>
    setMessages((current) => current.map((item) => (item._id === _id ? { ...item, reactions } : item))),
  );
  useSocketEvent<{ messageIds: string[]; readAt: string }>('chat:read', ({ messageIds, readAt }) =>
    setMessages((current) => current.map((item) => (messageIds.includes(item._id) ? { ...item, readAt } : item))),
  );
  useSocketEvent<{ messageId: string }>('chat:deleted', ({ messageId }) => setMessages((current) => current.filter((item) => item._id !== messageId)));

  // Read means it was on screen, not that it reached the phone.
  useEffect(() => {
    if (!focused) return;
    const unread = messages.filter((item) => item.senderId !== me.id && !item.readAt).map((item) => item._id);
    if (unread.length === 0) return;
    notify('chat:read', unread);
    const readAt = new Date().toISOString();
    setMessages((current) => current.map((item) => (unread.includes(item._id) ? { ...item, readAt } : item)));
  }, [focused, me.id, messages]);

  const deliver = useCallback(async (draft: ChatMessage) => {
    const mark = (status: 'sending' | 'failed') =>
      setMessages((current) => current.map((item) => (item._id === draft._id ? { ...item, status } : item)));
    mark('sending');
    try {
      let { mediaUrl } = draft;
      if (draft.photo && !mediaUrl) mediaUrl = (await postForm('/chat/media', {}, { field: 'media', file: draft.photo })).mediaUrl;
      const ack = await request('chat:send', {
        type: draft.type,
        text: draft.text,
        mediaUrl,
        clientId: draft.clientId,
        replyTo: typeof draft.replyTo === 'object' ? draft.replyTo?._id : draft.replyTo,
      });
      if (!ack.success) return mark('failed');
      setMessages((current) => merge(current, [{ ...ack.message, clientId: draft.clientId }]));
    } catch {
      mark('failed');
    }
  }, []);

  const send = useCallback(
    (content: { text?: string; photo?: Photo; replyTo?: ChatMessage | null }) => {
      if (isPreview) return toast('This is a preview. Sign in to write to your partner.');
      const clientId = newId();
      const draft: ChatMessage = {
        _id: clientId,
        clientId,
        senderId: me.id,
        type: content.photo ? 'image' : 'text',
        text: content.text,
        photo: content.photo,
        replyTo: content.replyTo ? { _id: content.replyTo._id, text: content.replyTo.text, type: content.replyTo.type, senderId: content.replyTo.senderId } : null,
        reactions: [],
        createdAt: new Date().toISOString(),
        status: 'sending',
      };
      setMessages((current) => [draft, ...current]);
      haptic('tap');
      deliver(draft);
    },
    [deliver, isPreview, me.id],
  );

  const typingSent = useRef(0);
  const setTyping = useCallback((isTyping: boolean) => {
    if (isTyping && Date.now() - typingSent.current < TYPING_EVERY_MS) return;
    typingSent.current = isTyping ? Date.now() : 0;
    notify('chat:typing', { isTyping });
  }, []);

  return {
    messages,
    loading,
    error,
    send,
    retry: deliver,
    setTyping,
    reload: () => load(1),
    loadOlder: () => {
      if (!atStart.current && messages.length > 0) load(page.current + 1);
    },
    react: (message: ChatMessage, emoji: string) => {
      if (!message.status) notify('chat:react', { messageId: message._id, emoji });
    },
    remove: async (message: ChatMessage) => {
      if (!message.status) {
        try {
          await api.delete(`/chat/messages/${message._id}`);
        } catch (err) {
          return toast(errorMessage(err, 'Could not delete it'), 'error');
        }
      }
      setMessages((current) => current.filter((item) => item._id !== message._id));
    },
  };
}
