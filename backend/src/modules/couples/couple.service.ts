import { getIo, userRoom } from '../../realtime/io';
import { syncCoupleMembership } from '../../sockets';
import { AppError } from '../../utils/appError';
import { runAtomically, Work } from '../../utils/transaction';
import { UserModel } from '../users/user.model';
import { CoupleModel, ICouple } from './couple.model';
import { CoupleInviteModel } from './coupleInvite.model';
import { PairingRequestModel } from './pairingRequest.model';

export async function sendPairingRequest(senderId: string, inviteCode: string, relationshipStartDate?: string) {
  const sender = await UserModel.findById(senderId);
  if (!sender) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  if (sender.coupleId) throw new AppError('You are already in an active couple', 409, 'ALREADY_PAIRED');

  const receiver = await UserModel.findOne({ inviteCode: inviteCode.trim().toUpperCase() });
  if (!receiver) throw new AppError('Invalid invitation code', 404, 'INVALID_INVITE_CODE');
  if (receiver._id.toString() === senderId) {
    throw new AppError('You cannot pair with yourself', 400, 'SELF_PAIRING_NOT_ALLOWED');
  }
  if (receiver.coupleId) {
    throw new AppError('This user is already paired with someone else', 409, 'PARTNER_ALREADY_PAIRED');
  }

  const existingPending = await PairingRequestModel.findOne({
    $or: [
      { senderId, receiverId: receiver._id, status: 'pending' },
      { senderId: receiver._id, receiverId: senderId, status: 'pending' },
    ],
  });
  if (existingPending) {
    throw new AppError('A pending pairing request already exists between you two', 409, 'DUPLICATE_PAIRING_REQUEST');
  }

  const request = await PairingRequestModel.create({
    senderId,
    receiverId: receiver._id,
    inviteCode: receiver.inviteCode,
    relationshipStartDate: relationshipStartDate ? new Date(relationshipStartDate) : undefined,
  });

  const populated = await request.populate('senderId receiverId', 'displayName username avatarUrl inviteCode');
  getIo()?.to(userRoom(String(receiver._id))).emit('pairing:request', populated);
  return populated;
}

export async function getPendingRequests(userId: string) {
  return PairingRequestModel.find({
    $or: [{ receiverId: userId }, { senderId: userId }],
    status: 'pending',
  })
    .populate('senderId receiverId', 'displayName username avatarUrl inviteCode')
    .sort({ createdAt: -1 });
}

export async function respondToPairingRequest(userId: string, requestId: string, action: 'accept' | 'reject') {
  const request = await PairingRequestModel.findById(requestId);
  if (!request || request.status !== 'pending') {
    throw new AppError('Pairing request not found or already processed', 404, 'REQUEST_NOT_FOUND');
  }
  if (request.receiverId.toString() !== userId) {
    throw new AppError('Only the recipient can respond to this request', 403, 'FORBIDDEN');
  }

  if (action === 'reject') {
    request.status = 'rejected';
    await request.save();
    getIo()?.to(userRoom(String(request.senderId))).emit('pairing:rejected', { requestId });
    return { status: 'rejected', request };
  }

  const couple = await pairUp([String(request.senderId), String(request.receiverId)], request.relationshipStartDate, async (session, undo) => {
    const claimed = await PairingRequestModel.findOneAndUpdate({ _id: request._id, status: 'pending' }, { status: 'accepted' }, { session });
    if (!claimed) throw new AppError('Pairing request not found or already processed', 404, 'REQUEST_NOT_FOUND');
    undo(() => PairingRequestModel.updateOne({ _id: request._id }, { status: 'pending' }));
  });
  return { status: 'accepted', couple };
}

/**
 * Makes two single people a couple, all or nothing, and tells both phones.
 * `claim` uses up whatever they agreed through, so it can never be used twice.
 */
export async function pairUp(members: [string, string], startDate: Date | undefined, claim: Work<void>): Promise<ICouple> {
  const couple = await runAtomically(async (session, undo) => {
    await claim(session, undo);
    // Without a date from either of them it stays open. The app then asks, and never counts from a made-up day.
    const [created] = await CoupleModel.create(
      [{ members, status: 'active', relationshipStartDate: startDate, anniversaryDate: startDate }],
      { session },
    );
    undo(() => CoupleModel.deleteOne({ _id: created._id }));

    // Each user is claimed only while still single, so two acceptances can never share a partner.
    for (const userId of members) {
      const result = await UserModel.updateOne({ _id: userId, coupleId: null }, { coupleId: created._id }, { session });
      if (result.modifiedCount !== 1) {
        throw new AppError('One of the users is already in an active couple', 409, 'ALREADY_PAIRED');
      }
      undo(() => UserModel.updateOne({ _id: userId, coupleId: created._id }, { $unset: { coupleId: 1 } }));
    }

    await PairingRequestModel.updateMany(
      { status: 'pending', $or: [{ senderId: { $in: members } }, { receiverId: { $in: members } }] },
      { status: 'cancelled' },
      { session },
    );
    // An old link must not work again if they ever part.
    await CoupleInviteModel.deleteMany({ inviterId: { $in: members }, usedBy: null }, { session });
    return created;
  });
  syncCoupleMembership(members, String(couple._id));
  return couple;
}

export async function getActiveCouple(userId: string) {
  const couple = await CoupleModel.findOne({ members: userId, status: 'active' }).populate(
    'members',
    'displayName username avatarUrl isOnline lastSeen bio',
  );
  if (!couple) throw new AppError('No active couple found', 404, 'COUPLE_NOT_FOUND');
  return couple;
}

export async function updateCoupleDates(
  coupleId: string,
  data: { relationshipStartDate?: string; anniversaryDate?: string; nickname?: string },
) {
  const couple = await CoupleModel.findByIdAndUpdate(
    coupleId,
    {
      ...(data.relationshipStartDate ? { relationshipStartDate: new Date(data.relationshipStartDate) } : {}),
      ...(data.anniversaryDate ? { anniversaryDate: new Date(data.anniversaryDate) } : {}),
      ...(data.nickname !== undefined ? { nickname: data.nickname } : {}),
    },
    { new: true },
  ).populate('members', 'displayName username avatarUrl isOnline lastSeen');
  return couple;
}

export async function unpairCouple(coupleId: string) {
  const couple = await CoupleModel.findById(coupleId);
  if (!couple || couple.status !== 'active') {
    throw new AppError('Active couple not found', 404, 'COUPLE_NOT_FOUND');
  }
  couple.status = 'unpaired';
  couple.unpairedAt = new Date();
  await couple.save();
  await UserModel.updateMany({ _id: { $in: couple.members } }, { $unset: { coupleId: 1 } });
  syncCoupleMembership(couple.members.map(String), null);
  return { message: 'Unpaired successfully' };
}
