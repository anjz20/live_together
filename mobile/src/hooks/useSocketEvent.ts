import { useEffect, useRef } from 'react';
import { getSocket } from '../services/socket';
import { useAppSelector } from './useAppStore';

/** Listens for a server event for as long as the component is mounted. The latest handler is always used. */
export function useSocketEvent<T = any>(event: string, handler: (data: T) => void): void {
  const latest = useRef(handler);
  latest.current = handler;
  // The socket is created after the first screens mount, so subscribe again once it is connected.
  const epoch = useAppSelector((s) => s.live.epoch);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const listener = (data: T) => latest.current(data);
    socket.on(event, listener);
    return () => {
      socket.off(event, listener);
    };
  }, [event, epoch]);
}
