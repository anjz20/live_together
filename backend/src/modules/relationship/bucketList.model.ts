import mongoose, { Document, Schema } from 'mongoose';

export interface IBucketListItem extends Document {
  coupleId: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  title: string;
  notes?: string;
  photoUrl?: string;
  completed: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const bucketListSchema = new Schema<IBucketListItem>(
  {
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    notes: { type: String, maxlength: 500 },
    photoUrl: { type: String },
    completed: { type: Boolean, default: false, index: true },
    completedAt: { type: Date },
  },
  { timestamps: true },
);

export const BucketListModel = mongoose.model<IBucketListItem>('BucketList', bucketListSchema);
