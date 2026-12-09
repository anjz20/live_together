import mongoose, { Document, Schema } from 'mongoose';

export interface IPairingRequest extends Document {
  senderId: mongoose.Types.ObjectId;
  receiverId: mongoose.Types.ObjectId;
  inviteCode: string;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  relationshipStartDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const pairingRequestSchema = new Schema<IPairingRequest>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    receiverId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    inviteCode: { type: String, required: true, uppercase: true },
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'cancelled'], default: 'pending', index: true },
    relationshipStartDate: { type: Date },
  },
  { timestamps: true },
);

pairingRequestSchema.index({ senderId: 1, receiverId: 1, status: 1 });

export const PairingRequestModel = mongoose.model<IPairingRequest>('PairingRequest', pairingRequestSchema);
