import mongoose from 'mongoose';
import { AppError } from '../../utils/appError';
import { UserModel } from '../users/user.model';
import { CoupleModel } from './couple.model';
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
    relationshipStartDate: relationshipStartDate ? new Date(relationshipStartDate) : new Date(),
  });

  return request.populate('senderId receiverId', 'displayName username avatarUrl inviteCode');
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
    return { status: 'rejected', request };
  }

  const [sender, receiver] = await Promise.all([
    UserModel.findById(request.senderId),
    UserModel.findById(request.receiverId),
  ]);

  if (!sender || !receiver) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  if (sender.coupleId || receiver.coupleId) {
    throw new AppError('One of the users is already in an active couple', 409, 'ALREADY_PAIRED');
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const startDate = request.relationshipStartDate || new Date();
    const [couple] = await CoupleModel.create(
      [
        {
          members: [sender._id, receiver._id],
          status: 'active',
          relationshipStartDate: startDate,
          anniversaryDate: startDate,
        },
      ],
      { session },
    );

    sender.coupleId = couple._id as mongoose.Types.ObjectId;
    receiver.coupleId = couple._id as mongoose.Types.ObjectId;
    request.status = 'accepted';

    await Promise.all([sender.save({ session }), receiver.save({ session }), request.save({ session })]);
    await PairingRequestModel.updateMany(
      {
        _id: { $ne: request._id },
        status: 'pending',
        $or: [{ senderId: sender._id }, { receiverId: sender._id }, { senderId: receiver._id }, { receiverId: receiver._id }],
      },
      { status: 'cancelled' },
      { session },
    );

    await session.commitTransaction();
    return { status: 'accepted', couple };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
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
  return { message: 'Unpaired successfully' };
}
