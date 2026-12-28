import crypto from 'crypto';
import { AppError } from '../../utils/appError';
import { UserModel } from '../users/user.model';
import { CoupleInviteModel, ICoupleInvite } from './coupleInvite.model';
import { getActiveCouple, pairUp } from './couple.service';

const VALID_FOR_MS = 7 * 24 * 60 * 60 * 1000;
const TOKEN = /^[\w-]{22}$/;

const gone = () => new AppError('This invitation has ended. Ask for a new link.', 404, 'INVITE_NOT_FOUND');
const open = (extra: object) => ({ ...extra, usedBy: null, expiresAt: { $gt: new Date() } });

export function findOpenInvite(inviterId: string): Promise<ICoupleInvite | null> {
  return CoupleInviteModel.findOne(open({ inviterId })).sort({ createdAt: -1 });
}

/** The same link as long as it still works, so one that was already sent never stops working. */
export async function createInvite(inviterId: string): Promise<ICoupleInvite> {
  const inviter = await UserModel.findById(inviterId);
  if (!inviter) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  if (inviter.coupleId) throw new AppError('You are already in an active couple', 409, 'ALREADY_PAIRED');
  return (
    (await findOpenInvite(inviterId)) ??
    CoupleInviteModel.create({
      inviterId,
      token: crypto.randomBytes(16).toString('base64url'),
      expiresAt: new Date(Date.now() + VALID_FOR_MS),
    })
  );
}

export async function cancelInvites(inviterId: string): Promise<void> {
  await CoupleInviteModel.deleteMany({ inviterId, usedBy: null });
}

/** Who is inviting. Anyone holding the link may see this, which is what the link is for. */
export async function describeInvite(token: string) {
  const invite = TOKEN.test(token) ? await CoupleInviteModel.findOne(open({ token })) : null;
  const inviter = invite && (await UserModel.findById(invite.inviterId));
  if (!invite || !inviter || inviter.coupleId) throw gone();
  return {
    inviterId: String(inviter._id),
    inviterName: inviter.displayName,
    avatarUrl: inviter.avatarUrl,
    inviteCode: inviter.inviteCode,
    expiresAt: invite.expiresAt,
  };
}

export async function acceptInvite(userId: string, token: string) {
  const invite = TOKEN.test(token) ? await CoupleInviteModel.findOne({ token }) : null;
  if (!invite) throw gone();
  // A second tap, or a retry after a lost answer.
  if (String(invite.usedBy) === userId) return getActiveCouple(userId);
  if (String(invite.inviterId) === userId) {
    throw new AppError('This is your own invitation. Send it to your partner.', 400, 'SELF_PAIRING_NOT_ALLOWED');
  }
  return pairUp([String(invite.inviterId), userId], undefined, async (session, undo) => {
    const claimed = await CoupleInviteModel.findOneAndUpdate(open({ _id: invite._id }), { usedBy: userId }, { session });
    if (!claimed) throw gone();
    undo(() => CoupleInviteModel.updateOne({ _id: invite._id }, { usedBy: null }));
  });
}
