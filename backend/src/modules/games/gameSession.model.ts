import mongoose, { Document, Schema } from 'mongoose';

export type GameType =
  | 'tic_tac_toe'
  | 'truth_or_dare'
  | 'would_you_rather'
  | 'couple_quiz'
  | 'who_knows_whom'
  | 'ludo';

export interface IGameSession extends Document {
  coupleId: mongoose.Types.ObjectId;
  gameType: GameType;
  status: 'active' | 'completed' | 'abandoned';
  currentTurnUserId?: mongoose.Types.ObjectId;
  winnerUserId?: mongoose.Types.ObjectId;
  isDraw?: boolean;
  state: Record<string, unknown>;
  scores: Record<string, number>;
  createdAt: Date;
  updatedAt: Date;
}

const gameSessionSchema = new Schema<IGameSession>(
  {
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, index: true },
    gameType: {
      type: String,
      enum: ['tic_tac_toe', 'truth_or_dare', 'would_you_rather', 'couple_quiz', 'who_knows_whom', 'ludo'],
      required: true,
      index: true,
    },
    status: { type: String, enum: ['active', 'completed', 'abandoned'], default: 'active', index: true },
    currentTurnUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    winnerUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    isDraw: { type: Boolean, default: false },
    state: { type: Schema.Types.Mixed, default: {} },
    scores: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

export const GameSessionModel = mongoose.model<IGameSession>('GameSession', gameSessionSchema);
