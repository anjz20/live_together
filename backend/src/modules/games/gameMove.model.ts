import mongoose, { Document, Schema } from 'mongoose';

export interface IGameMove extends Document {
  sessionId: mongoose.Types.ObjectId;
  coupleId: mongoose.Types.ObjectId;
  playerId: mongoose.Types.ObjectId;
  moveType: string;
  payload: Record<string, unknown>;
  moveId?: string;
  version?: number;
  createdAt: Date;
}

const gameMoveSchema = new Schema<IGameMove>(
  {
    sessionId: { type: Schema.Types.ObjectId, ref: 'GameSession', required: true, index: true },
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, index: true },
    playerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    moveType: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, default: {} },
    moveId: { type: String },
    version: { type: Number },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const GameMoveModel = mongoose.model<IGameMove>('GameMove', gameMoveSchema);
