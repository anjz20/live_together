import mongoose, { Document, Schema } from 'mongoose';

export interface IDailyQuestion extends Document {
  coupleId: mongoose.Types.ObjectId;
  dateKey: string;
  question: string;
  answers: Array<{
    userId: mongoose.Types.ObjectId;
    answer: string;
    answeredAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const dailyQuestionSchema = new Schema<IDailyQuestion>(
  {
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, index: true },
    dateKey: { type: String, required: true, index: true },
    question: { type: String, required: true },
    answers: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        answer: { type: String, required: true, maxlength: 1000 },
        answeredAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

dailyQuestionSchema.index({ coupleId: 1, dateKey: 1 }, { unique: true });

export const DailyQuestionModel = mongoose.model<IDailyQuestion>('DailyQuestion', dailyQuestionSchema);
