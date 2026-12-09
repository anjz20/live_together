import mongoose, { Document, Schema } from 'mongoose';

export interface ICouple extends Document {
  members: mongoose.Types.ObjectId[];
  status: 'active' | 'unpaired';
  relationshipStartDate: Date;
  anniversaryDate: Date;
  nickname?: string;
  unpairedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const coupleSchema = new Schema<ICouple>(
  {
    members: {
      type: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
      validate: {
        validator: (val: mongoose.Types.ObjectId[]) => val.length === 2,
        message: 'A couple must contain exactly two users.',
      },
      index: true,
    },
    status: { type: String, enum: ['active', 'unpaired'], default: 'active', index: true },
    relationshipStartDate: { type: Date, default: Date.now },
    anniversaryDate: { type: Date, default: Date.now },
    nickname: { type: String, trim: true, maxlength: 60 },
    unpairedAt: { type: Date },
  },
  { timestamps: true },
);

export const CoupleModel = mongoose.model<ICouple>('Couple', coupleSchema);
