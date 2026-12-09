import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  coupleId?: mongoose.Types.ObjectId;
  type: 'message' | 'call' | 'game' | 'pairing' | 'anniversary' | 'gift';
  title: string;
  body: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple' },
    type: { type: String, enum: ['message', 'call', 'game', 'pairing', 'anniversary', 'gift'], required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    data: { type: Schema.Types.Mixed },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const NotificationModel = mongoose.model<INotification>('Notification', notificationSchema);
