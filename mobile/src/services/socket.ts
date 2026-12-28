import AsyncStorage from '@react-native-async-storage/async-storage';
import { io, Socket } from 'socket.io-client';
import { SERVER_ORIGIN } from '../config/server';
import { refreshSession } from './api';

let socket: Socket | null = null;

export interface Ack {
  success: boolean;
  code?: string;
  error?: string;
  [key: string]: any;
}

/** One socket for the whole app. Safe to call repeatedly. */
export function connectSocket(): Socket {
  if (socket) {
    if (!socket.connected) socket.connect();
    return socket;
  }
  socket = io(SERVER_ORIGIN, {
    // Read on every attempt, so a reconnect after an hour uses the current token.
    auth: (callback) => {
      AsyncStorage.getItem('accessToken').then((token) => callback({ token }), () => callback({}));
    },
    transports: ['websocket'],
    reconnection: true,
    reconnectionDelay: 700,
    reconnectionDelayMax: 6000,
  });
  const current = socket;
  current.on('connect_error', async () => {
    // `active` is false only when the server refused us, which means the access token has expired.
    if (current.active) return;
    if ((await refreshSession()) && socket === current) current.connect();
  });
  return current;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectSocket(): void {
  socket?.removeAllListeners();
  socket?.io.removeAllListeners();
  socket?.disconnect();
  socket = null;
}

const OFFLINE: Ack = { success: false, code: 'OFFLINE', error: "You're offline. We'll reconnect you in a moment." };

/** Sends an event and waits for the server's answer. Never throws. */
export async function request(event: string, payload: unknown = {}, timeoutMs = 6000): Promise<Ack> {
  if (!socket) return OFFLINE;
  try {
    return (await socket.timeout(timeoutMs).emitWithAck(event, payload)) as Ack;
  } catch {
    return OFFLINE;
  }
}

/** Fire and forget. Dropped while offline, because a late "typing" would be a lie. */
export function notify(event: string, payload: unknown = {}): void {
  if (socket?.connected) socket.emit(event, payload);
}
