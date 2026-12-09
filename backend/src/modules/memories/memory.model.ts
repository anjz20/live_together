import mongoose, { Document, Schema } from 'mongoose';

export interface IMemory extends Document {
  coupleId: mongoose.Types.ObjectId;
  authorId: mongoose.Types.ObjectId;
  title: string;
  caption?: string;
  imageUrl: string;
  album: string;
  memoryDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const memorySchema = new Schema<IMemory>(
  {
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, index: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    caption: { type: String, maxlength: 500 },
    imageUrl: { type: String, required: true },
    album: { type: String, default: 'Our Favorites', trim: true, index: true },
    memoryDate: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true },
);

export const MemoryModel = mongoose.model<IMemory>('Memory', memorySchema);
