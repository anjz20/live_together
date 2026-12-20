import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { Server, Socket } from 'socket.io';
import { env } from '../config/env';
import { CallModel } from '../modules/calls/call.model';
import { MessageModel } from '../modules/chat/message.model';
import { CoupleModel } from '../modules/couples/couple.model';
import { GameMoveModel } from '../modules/games/gameMove.model';
import { GameSessionModel } from '../modules/games/gameSession.model';
import { createOrRestoreTicTacToe, makeTicTacToeMove, rematchTicTacToe } from '../modules/games/ticTacToe.service';
import { MusicRoomModel } from '../modules/music/musicRoom.model';
import { UserModel } from '../modules/users/user.model';
import { WatchRoomModel } from '../modules/watch-rooms/watchRoom.model';
import { AuthUserPayload } from '../types/express';
import { logger } from '../utils/logger';

interface AuthedSocket extends Socket {
  user?: AuthUserPayload;
}

export function initializeSocketServer(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: { origin: env.corsOrigin, methods: ['GET', 'POST'] },
  });

  io.use(async (socket: AuthedSocket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, env.jwtAccessSecret) as AuthUserPayload;
      const couple = await CoupleModel.findOne({ members: decoded.userId, status: 'active' }).lean();
      socket.user = { ...decoded, coupleId: couple?._id.toString() };
      next();
    } catch {
      next(new Error('Invalid socket token'));
    }
  });

  io.on('connection', async (socket: AuthedSocket) => {
    const userId = socket.user!.userId;
    const coupleId = socket.user?.coupleId;

    await UserModel.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() });
    socket.join(`user:${userId}`);
    if (coupleId) {
      socket.join(`couple:${coupleId}`);
      socket.to(`couple:${coupleId}`).emit('presence:update', { userId, isOnline: true });
    }

    // Chat events
    socket.on('chat:send', async (payload, ack) => {
      try {
        if (!coupleId) {
          if (ack) ack({ success: false, error: 'No active couple' });
          return;
        }
        const message = await MessageModel.create({
          coupleId,
          senderId: userId,
          type: payload.type || 'text',
          text: payload.text,
          mediaUrl: payload.mediaUrl,
          durationSec: payload.durationSec,
          replyTo: payload.replyTo,
          deliveredAt: new Date(),
        });
        io.to(`couple:${coupleId}`).emit('chat:new', message);
        if (ack) ack({ success: true, message });
      } catch (err: any) {
        logger.error('chat:send error', err);
        if (ack) ack({ success: false, error: err?.message || 'Failed to send message' });
      }
    });

    socket.on('chat:typing', (payload: boolean | { isTyping: boolean }) => {
      const isTyping = typeof payload === 'boolean' ? payload : Boolean(payload?.isTyping);
      if (coupleId) socket.to(`couple:${coupleId}`).emit('chat:typing', { userId, isTyping });
    });

    socket.on('chat:react', async (payload: { messageId: string; emoji: string }) => {
      if (!coupleId || !payload?.messageId || !payload?.emoji) return;
      const updated = await MessageModel.findOneAndUpdate(
        { _id: payload.messageId, coupleId },
        { $pull: { reactions: { userId } } },
        { new: true },
      );
      if (!updated) return;
      const withReaction = await MessageModel.findOneAndUpdate(
        { _id: payload.messageId, coupleId },
        { $push: { reactions: { userId, emoji: payload.emoji } } },
        { new: true },
      );
      if (withReaction) io.to(`couple:${coupleId}`).emit('chat:reacted', withReaction);
    });

    socket.on('chat:read', async (messageIds: string[]) => {
      if (!coupleId || !Array.isArray(messageIds) || messageIds.length === 0) return;
      const now = new Date();
      await MessageModel.updateMany({ _id: { $in: messageIds }, coupleId }, { readAt: now });
      socket.to(`couple:${coupleId}`).emit('chat:read', { messageIds, readAt: now });
    });

    // Game events
    socket.on('game:move', async (payload: { sessionId: string; moveType: string; data: Record<string, unknown> }) => {
      if (!coupleId) return;
      const session = await GameSessionModel.findOne({ _id: payload.sessionId, coupleId });
      if (!session) return;

      await GameMoveModel.create({
        sessionId: session._id,
        coupleId,
        playerId: userId,
        moveType: payload.moveType,
        payload: payload.data,
      });

      session.state = { ...session.state, ...payload.data };
      if (payload.data.nextTurnUserId) {
        session.currentTurnUserId = payload.data.nextTurnUserId as never;
      }
      if (payload.data.winnerUserId) {
        session.winnerUserId = payload.data.winnerUserId as never;
        session.status = 'completed';
      }
      if (payload.data.isDraw) {
        session.isDraw = true;
        session.status = 'completed';
      }
      await session.save();
      io.to(`couple:${coupleId}`).emit('game:state', session);
    });

    // Music synchronization
    socket.on('music:sync', async (payload: { isPlaying: boolean; positionSec: number; currentTrack?: unknown }) => {
      if (!coupleId) return;
      const room = await MusicRoomModel.findOneAndUpdate(
        { coupleId },
        {
          isPlaying: payload.isPlaying,
          positionSec: payload.positionSec,
          ...(payload.currentTrack ? { currentTrack: payload.currentTrack } : {}),
          lastSyncedAt: new Date(),
        },
        { new: true, upsert: true },
      );
      io.to(`couple:${coupleId}`).emit('music:state', room);
    });

    // Watch room synchronization
    socket.on('watch:sync', async (payload: { roomId: string; isPlaying: boolean; positionSec: number }) => {
      if (!coupleId) return;
      const room = await WatchRoomModel.findOneAndUpdate(
        { _id: payload.roomId, coupleId },
        { isPlaying: payload.isPlaying, positionSec: payload.positionSec, lastSyncedAt: new Date() },
        { new: true },
      );
      if (room) io.to(`couple:${coupleId}`).emit('watch:state', room);
    });

    socket.on('watch:reaction', (emoji: string) => {
      if (coupleId) io.to(`couple:${coupleId}`).emit('watch:reaction', { userId, emoji });
    });

    // Tic Tac Toe & Game Room Events
    socket.on('game:invite', (payload: { gameType: string }, ack) => {
      if (!coupleId) return ack?.({ success: false, error: 'No active couple' });
      socket.to(`couple:${coupleId}`).emit('game:invite-received', { fromUserId: userId, gameType: payload?.gameType || 'tic_tac_toe' });
      ack?.({ success: true });
    });

    socket.on('game:invite-accept', async (payload: { gameType: string }, ack) => {
      try {
        if (!coupleId) return ack?.({ success: false, error: 'No active couple' });
        const session = await createOrRestoreTicTacToe(coupleId, userId);
        io.to(`couple:${coupleId}`).emit('game:invite-accepted', { session });
        io.to(`couple:${coupleId}`).emit('game:state', session);
        ack?.({ success: true, session });
      } catch (err: any) {
        ack?.({ success: false, error: err?.message });
      }
    });

    socket.on('game:invite-reject', () => {
      if (coupleId) socket.to(`couple:${coupleId}`).emit('game:invite-rejected', { byUserId: userId });
    });

    socket.on('game:create', async (_payload: unknown, ack) => {
      try {
        if (!coupleId) return ack?.({ success: false, error: 'No active couple' });
        const session = await createOrRestoreTicTacToe(coupleId, userId);
        io.to(`couple:${coupleId}`).emit('game:state', session);
        ack?.({ success: true, session });
      } catch (err: any) {
        ack?.({ success: false, error: err?.message });
      }
    });

    socket.on('game:ttt:move', async (payload: { sessionId: string; index: number }, ack) => {
      try {
        if (!coupleId) return ack?.({ success: false, error: 'No active couple' });
        const session = await makeTicTacToeMove(payload.sessionId, coupleId, userId, payload.index);
        io.to(`couple:${coupleId}`).emit('game:state', session);
        ack?.({ success: true, session });
      } catch (err: any) {
        socket.emit('game:error', { message: err?.message || 'Invalid move' });
        ack?.({ success: false, error: err?.message });
      }
    });

    socket.on('game:rematch', async (payload: { sessionId: string }, ack) => {
      try {
        if (!coupleId) return ack?.({ success: false, error: 'No active couple' });
        const session = await rematchTicTacToe(payload.sessionId, coupleId, userId);
        io.to(`couple:${coupleId}`).emit('game:rematch-accepted', { session });
        io.to(`couple:${coupleId}`).emit('game:state', session);
        ack?.({ success: true, session });
      } catch (err: any) {
        ack?.({ success: false, error: err?.message });
      }
    });

    for (const event of ['game:prompt', 'game:dice', 'media:music', 'media:youtube'] as const) {
      socket.on(event, (payload: unknown) => {
        if (coupleId) socket.to(`couple:${coupleId}`).emit(event, payload);
      });
    }

    // WebRTC Call signaling
    socket.on('call:offer', async (payload: { type: 'audio' | 'video'; sdp: unknown; receiverId: string }) => {
      if (!coupleId) return;
      const call = await CallModel.create({
        coupleId,
        callerId: userId,
        receiverId: payload.receiverId,
        type: payload.type,
        status: 'ringing',
      });
      socket.to(`couple:${coupleId}`).emit('call:incoming', { callId: call._id, callerId: userId, ...payload });
    });

    socket.on('call:answer', async (payload: { callId: string; sdp: unknown }) => {
      if (!coupleId) return;
      await CallModel.findByIdAndUpdate(payload.callId, { status: 'accepted', startedAt: new Date() });
      socket.to(`couple:${coupleId}`).emit('call:answered', payload);
    });

    socket.on('call:ice-candidate', (payload: { candidate: unknown }) => {
      if (coupleId) socket.to(`couple:${coupleId}`).emit('call:ice-candidate', payload);
    });

    socket.on('call:end', async (payload: { callId?: string; status?: 'rejected' | 'ended' }) => {
      if (!coupleId) return;
      if (payload.callId) {
        await CallModel.findByIdAndUpdate(payload.callId, {
          status: payload.status || 'ended',
          endedAt: new Date(),
        });
      }
      io.to(`couple:${coupleId}`).emit('call:ended', payload);
    });

    socket.on('disconnect', async () => {
      await UserModel.findByIdAndUpdate(userId, { isOnline: false, lastSeen: new Date() });
      if (coupleId) {
        socket.to(`couple:${coupleId}`).emit('presence:update', {
          userId,
          isOnline: false,
          lastSeen: new Date(),
        });
      }
      logger.info(`Socket disconnected: ${userId}`);
    });
  });

  return io;
}
