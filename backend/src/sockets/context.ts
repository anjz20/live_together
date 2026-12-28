import type { Server, Socket } from 'socket.io';
import { GameRuleError } from '../modules/games/engines';
import { AppError } from '../utils/appError';
import { logger } from '../utils/logger';

export interface SocketUser {
  userId: string;
  /** Read at call time, never captured: pairing and unpairing change it on a live socket. */
  coupleId?: string;
}

export interface AppSocket extends Socket {
  data: SocketUser;
}

export interface HandlerContext {
  io: Server;
  socket: AppSocket;
  userId: string;
  /** Throws when the user has no active partner. */
  requireCouple: () => string;
}

type Ack = (response: Record<string, unknown>) => void;

/**
 * Registers a handler that always acknowledges and never rejects.
 * An unhandled rejection in a socket handler would take the whole server down.
 */
export function on(
  { socket }: HandlerContext,
  event: string,
  handler: (payload: any) => Promise<Record<string, unknown> | void> | Record<string, unknown> | void,
  onError?: (payload: any, code: string) => Promise<Record<string, unknown>>,
): void {
  socket.on(event, async (...args: unknown[]) => {
    const last = args[args.length - 1];
    const ack: Ack | undefined = typeof last === 'function' ? (last as Ack) : undefined;
    const payload = typeof args[0] === 'function' ? undefined : args[0];
    try {
      const result = await handler(payload ?? {});
      ack?.({ success: true, ...(result ?? {}) });
    } catch (error) {
      const known = error instanceof GameRuleError || error instanceof AppError;
      if (!known) logger.error(`${event} failed`, error);
      const code = known ? (error as GameRuleError).code : 'SERVER_ERROR';
      const message = known ? (error as Error).message : 'Something went wrong. Please try again.';
      const extra = await onError?.(payload ?? {}, code).catch(() => ({}));
      ack?.({ success: false, code, error: message, ...extra });
      if (!ack && event.startsWith('game:')) socket.emit('game:error', { code, message });
    }
  });
}
