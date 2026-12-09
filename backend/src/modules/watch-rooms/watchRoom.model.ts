import mongoose, { Document, Schema } from 'mongoose';

export interface IWatchRoom extends Document {
  coupleId: mongoose.Types.ObjectId;
  hostUserId: mongoose.Types.ObjectId;
  title: string;
  videoUrl: string;
  sourceType: 'authorized' | 'user_upload' | 'demo';
  isPlaying: boolean;
  positionSec: number;
  lastSyncedAt: Date;
  status: 'active' | 'ended';
  scheduledFor?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const watchRoomSchema = new Schema<IWatchRoom>(
  {
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, index: true },
    hostUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    videoUrl: { type: String, required: true },
    sourceType: { type: String, enum: ['authorized', 'user_upload', 'demo'], default: 'demo' },
    isPlaying: { type: Boolean, default: false },
    positionSec: { type: Number, default: 0 },
    lastSyncedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['active', 'ended'], default: 'active', index: true },
    scheduledFor: { type: Date },
  },
  { timestamps: true },
);

export const WatchRoomModel = mongoose.model<IWatchRoom>('WatchRoom', watchRoomSchema);
