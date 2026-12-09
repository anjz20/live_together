import mongoose, { Document, Schema } from 'mongoose';

export interface ILoveLetter extends Document {
  coupleId: mongoose.Types.ObjectId;
  authorId: mongoose.Types.ObjectId;
  recipientId: mongoose.Types.ObjectId;
  promptCategory:
    | 'miss_me'
    | 'sad'
    | 'happy'
    | 'motivation'
    | 'anniversary'
    | 'custom';
  title: string;
  body: string;
  isOpened: boolean;
  openedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const loveLetterSchema = new Schema<ILoveLetter>(
  {
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, index: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    promptCategory: {
      type: String,
      enum: ['miss_me', 'sad', 'happy', 'motivation', 'anniversary', 'custom'],
      default: 'miss_me',
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, maxlength: 5000 },
    isOpened: { type: Boolean, default: false },
    openedAt: { type: Date },
  },
  { timestamps: true },
);

export const LoveLetterModel = mongoose.model<ILoveLetter>('LoveLetter', loveLetterSchema);
