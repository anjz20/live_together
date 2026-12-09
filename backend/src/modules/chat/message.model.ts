import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage extends Document {
  coupleId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  type: 'text' | 'image' | 'video' | 'voice' | 'sticker' | 'gift';
  text?: string;
  mediaUrl?: string;
  durationSec?: number;
  replyTo?: mongoose.Types.ObjectId;
  reactions: Array<{ userId: mongoose.Types.ObjectId; emoji: string }>;
  deliveredAt?: Date;
  readAt?: Date;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['text', 'image', 'video', 'voice', 'sticker', 'gift'], default: 'text' },
    text: { type: String, maxlength: 4000 },
    mediaUrl: { type: String },
    durationSec: { type: Number },
    replyTo: { type: Schema.Types.ObjectId, ref: 'Message' },
    reactions: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        emoji: { type: String, required: true },
      },
    ],
    deliveredAt: { type: Date },
    readAt: { type: Date },
    deletedAt: { type: Date },
  },
  { timestamps: true },
);

messageSchema.index({ coupleId: 1, createdAt: -1 });

export const MessageModel = mongoose.model<IMessage>('Message', messageSchema);
