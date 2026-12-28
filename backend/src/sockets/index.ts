import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import { env } from '../config/env';
import { CoupleModel } from '../modules/couples/couple.model';
import { UserModel } from '../modules/users/user.model';
import { coupleRoom, getIo, setIo, userRoom } from '../realtime/io';
import { broadcastLiveState, buildLiveState } from '../realtime/live.service';
import { settleAfterRestart, settleMedia } from '../realtime/media.service';
import { presence } from '../realtime/presence.registry';
import { AuthUserPayload } from '../types/express';
import { AppError } from '../utils/appError';
import { logger } from '../utils/logger';
import { registerCallHandlers } from './call.handlers';
import { registerChatHandlers } from './chat.handlers';
import { AppSocket, HandlerContext, on } from './context';
import { initializeGameClocks, onGamePresenceChanged, registerGameHandlers } from './game.handlers';
import { registerMediaHandlers } from './media.handlers';

export function initializeSocketServer(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: { origin: env.corsOrigin, methods: ['GET', 'POST'] },
    // Notice a phone that lost signal within about 18 seconds instead of the default 45.
    pingInterval: 10_000,
    pingTimeout: 8_000,
  });
  setIo(io);

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      if (!token) return next(new Error('Authentication required'));

      const { userId } = jwt.verify(token, env.jwtAccessSecret) as AuthUserPayload;
      const couple = await CoupleModel.findOne({ members: userId, status: 'active' }).lean();
      (socket as AppSocket).data = { userId, coupleId: couple?._id.toString() };
      next();
    } catch {
      next(new Error('Invalid socket token'));
    }
  });

  io.on('connection', (rawSocket) => {
    const socket = rawSocket as AppSocket;
    const { userId } = socket.data;
    const ctx: HandlerContext = {
      io,
      socket,
      userId,
      requireCouple: () => {
        if (!socket.data.coupleId) throw new AppError('No active couple', 403, 'NO_COUPLE');
        return socket.data.coupleId;
      },
    };

    presence.connect(socket.id, userId, socket.data.coupleId);
    socket.join(userRoom(userId));
    if (socket.data.coupleId) socket.join(coupleRoom(socket.data.coupleId));

    registerChatHandlers(ctx);
    registerGameHandlers(ctx);
    registerMediaHandlers(ctx);
    registerCallHandlers(ctx);

    /** Full snapshot on demand, used right after connecting or returning from the background. */
    on(ctx, 'live:sync', async () => ({ live: await buildLiveState(ctx.requireCouple()) }));

    socket.on('disconnect', (reason) => {
      const { coupleId } = socket.data;
      const openGames = presence.gamesOpenOn(socket.id);
      const wasLast = presence.disconnect(socket.id);
      const lastSeen = new Date();

      const goOffline = () => {
        UserModel.updateOne({ _id: userId }, { isOnline: false, lastSeen })
          .catch((error) => logger.error('Could not store presence', error))
          .finally(() => broadcastLiveState(coupleId));
        settleMedia(coupleId);
        if (coupleId) io.to(coupleRoom(coupleId)).emit('presence:update', { userId, isOnline: false, lastSeen });
      };
      if (wasLast) {
        // Closing the app is final. A dropped connection gets a moment to come back.
        if (reason === 'client namespace disconnect') goOffline();
        else presence.startGrace(userId, goOffline);
      }

      if (coupleId) {
        for (const sessionId of openGames) {
          onGamePresenceChanged(coupleId, sessionId).catch((error) => logger.error('Could not pause game', error));
        }
        broadcastLiveState(coupleId);
      }
      logger.info(`Socket disconnected: ${userId} (${reason})`);
    });

    UserModel.updateOne({ _id: userId }, { isOnline: true, lastSeen: new Date() })
      .catch((error) => logger.error('Could not store presence', error))
      .finally(() => broadcastLiveState(socket.data.coupleId));
    if (socket.data.coupleId) {
      socket.to(coupleRoom(socket.data.coupleId)).emit('presence:update', { userId, isOnline: true });
    }
  });

  return io;
}

/** Runs once after the database is ready. Nobody can be online before the server accepts connections. */
export async function resetRealtimeState(): Promise<void> {
  await UserModel.updateMany({ isOnline: true }, { isOnline: false });
  await initializeGameClocks();
  settleAfterRestart();
}

/** Moves already-connected phones into (or out of) a couple without making them reconnect. */
export function syncCoupleMembership(userIds: string[], coupleId: string | null): void {
  const io = getIo();
  if (!io) return;
  for (const socket of io.sockets.sockets.values() as Iterable<AppSocket>) {
    if (!userIds.includes(socket.data.userId)) continue;
    if (socket.data.coupleId) socket.leave(coupleRoom(socket.data.coupleId));
    socket.data.coupleId = coupleId ?? undefined;
    if (coupleId) socket.join(coupleRoom(coupleId));
  }
  for (const userId of userIds) {
    presence.setCouple(userId, coupleId ?? undefined);
    io.to(userRoom(userId)).emit(coupleId ? 'couple:paired' : 'couple:unpaired', { coupleId });
  }
  if (coupleId) broadcastLiveState(coupleId);
}
