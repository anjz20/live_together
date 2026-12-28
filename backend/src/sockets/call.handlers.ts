import { CallModel } from '../modules/calls/call.model';
import { CoupleModel } from '../modules/couples/couple.model';
import { coupleRoom } from '../realtime/io';
import { AppError } from '../utils/appError';
import { HandlerContext, on } from './context';

export function registerCallHandlers(ctx: HandlerContext): void {
  const { io, socket, userId, requireCouple } = ctx;

  on(ctx, 'call:offer', async (payload) => {
    const coupleId = requireCouple();
    const type = payload.type === 'video' ? 'video' : 'audio';
    // The receiver is always the partner, whatever the client claims.
    const couple = await CoupleModel.findById(coupleId).lean();
    const receiverId = couple?.members.map(String).find((id) => id !== userId);
    if (!receiverId) throw new AppError('No partner to call', 400, 'NO_COUPLE');
    const call = await CallModel.create({ coupleId, callerId: userId, receiverId, type, status: 'ringing' });
    socket.to(coupleRoom(coupleId)).emit('call:incoming', { callId: call._id, callerId: userId, type, sdp: payload.sdp });
    return { callId: call._id };
  });

  on(ctx, 'call:answer', async (payload) => {
    const coupleId = requireCouple();
    await CallModel.findOneAndUpdate({ _id: payload.callId, coupleId }, { status: 'accepted', startedAt: new Date() });
    socket.to(coupleRoom(coupleId)).emit('call:answered', { callId: payload.callId, sdp: payload.sdp });
  });

  on(ctx, 'call:ice-candidate', (payload) => {
    socket.to(coupleRoom(requireCouple())).emit('call:ice-candidate', { candidate: payload.candidate });
  });

  on(ctx, 'call:end', async (payload) => {
    const coupleId = requireCouple();
    const status = payload.status === 'rejected' ? 'rejected' : 'ended';
    if (payload.callId) {
      await CallModel.findOneAndUpdate({ _id: payload.callId, coupleId }, { status, endedAt: new Date() });
    }
    io.to(coupleRoom(coupleId)).emit('call:ended', { callId: payload.callId, status });
  });
}
