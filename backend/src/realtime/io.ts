import type { Server } from 'socket.io';

let io: Server | null = null;

export function setIo(server: Server): void {
  io = server;
}

/** Lets REST controllers push live events. Null in scripts that never start the socket server. */
export function getIo(): Server | null {
  return io;
}

export const userRoom = (userId: string) => `user:${userId}`;
export const coupleRoom = (coupleId: string) => `couple:${coupleId}`;
