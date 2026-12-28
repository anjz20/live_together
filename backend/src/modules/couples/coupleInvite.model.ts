import mongoose, { Document, Schema } from 'mongoose';

/** A personal link. Making one is already saying yes, so whoever uses it first is connected right away. */
export interface ICoupleInvite extends Document {
  token: string;
  inviterId: mongoose.Types.ObjectId;
  usedBy?: mongoose.Types.ObjectId | null;
  expiresAt: Date;
}

const coupleInviteSchema = new Schema<ICoupleInvite>(
  {
    token: { type: String, required: true, unique: true },
    inviterId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    usedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    // MongoDB removes the invitation by itself once this moment has passed.
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true },
);

export const CoupleInviteModel = mongoose.model<ICoupleInvite>('CoupleInvite', coupleInviteSchema);
