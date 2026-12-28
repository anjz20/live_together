import { MessageModel } from '../modules/chat/message.model';
import { coupleRoom } from '../realtime/io';
import { broadcastLiveState } from '../realtime/live.service';
import { presence } from '../realtime/presence.registry';
import { AppError } from '../utils/appError';
import { HandlerContext, on } from './context';

export function registerChatHandlers(ctx: HandlerContext): void {
  const { io, socket, userId, requireCouple } = ctx;

  const setTyping = (isTyping: boolean) => {
    const coupleId = requireCouple();
    const announce = (value: boolean) => {
      socket.to(coupleRoom(coupleId)).emit('chat:typing', { userId, isTyping: value });
      broadcastLiveState(coupleId);
    };
    if (presence.setTyping(userId, isTyping, () => announce(false))) announce(isTyping);
  };

  on(ctx, 'chat:send', async (payload) => {
    const coupleId = requireCouple();
    const text = typeof payload.text === 'string' ? payload.text.trim() : undefined;
    if (!text && !payload.mediaUrl) throw new AppError('Write something first', 400, 'EMPTY_MESSAGE');
    const saved = await MessageModel.create({
      coupleId,
      senderId: userId,
      type: payload.type || 'text',
      text,
      mediaUrl: payload.mediaUrl,
      durationSec: payload.durationSec,
      replyTo: payload.replyTo,
      deliveredAt: new Date(),
    });
    // `clientId` lets the sender swap its optimistic bubble for the stored message.
    const message = { ...saved.toObject(), clientId: payload.clientId };
    io.to(coupleRoom(coupleId)).emit('chat:new', message);
    setTyping(false);
    return { message };
  });

  on(ctx, 'chat:typing', (payload: boolean | { isTyping?: boolean }) => {
    setTyping(typeof payload === 'boolean' ? payload : Boolean(payload?.isTyping));
  });

  on(ctx, 'chat:react', async ({ messageId, emoji }) => {
    const coupleId = requireCouple();
    if (!messageId || typeof emoji !== 'string' || emoji.length > 16) return;
    const filter = { _id: messageId, coupleId };
    const before = await MessageModel.findOneAndUpdate(filter, { $pull: { reactions: { userId } } });
    if (!before) return;
    // Sending the same reaction again removes it.
    const isUndo = before.reactions.some((item) => String(item.userId) === userId && item.emoji === emoji);
    const updated = isUndo
      ? await MessageModel.findOne(filter)
      : await MessageModel.findOneAndUpdate(filter, { $push: { reactions: { userId, emoji } } }, { new: true });
    if (updated) io.to(coupleRoom(coupleId)).emit('chat:reacted', updated);
  });

  on(ctx, 'chat:read', async (messageIds: string[]) => {
    const coupleId = requireCouple();
    if (!Array.isArray(messageIds) || messageIds.length === 0) return;
    const readAt = new Date();
    await MessageModel.updateMany(
      { _id: { $in: messageIds.slice(0, 200) }, coupleId, senderId: { $ne: userId }, readAt: { $exists: false } },
      { readAt },
    );
    socket.to(coupleRoom(coupleId)).emit('chat:read', { messageIds, readAt });
  });
}
