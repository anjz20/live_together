import mongoose, { Document, Schema } from 'mongoose';
import { GAME_TYPES, GameType } from './engines/types';

export type { GameType };

export type GameStatus = 'pending' | 'active' | 'completed' | 'abandoned' | 'declined' | 'expired';

export interface GameTimer {
  /** Identifies the step being timed, so a late timeout can never act on the next one. */
  key: string;
  durationMs: number;
  /** Null while paused because a player is away. `remainingMs` then holds what is left. */
  endsAt: Date | null;
  remainingMs: number;
}

export interface GameStroke {
  id: string;
  canvasId: string;
  color: string;
  width: number;
  /** Flat [x0, y0, x1, y1, …] in 0..1, so a drawing looks the same on any screen size. */
  points: number[];
}

export interface GameSessionData {
  _id: mongoose.Types.ObjectId;
  coupleId: mongoose.Types.ObjectId;
  gameType: GameType;
  status: GameStatus;
  /** True while pending or active. Backs the "one open game of each kind" unique index. */
  isOpen?: boolean;
  players: mongoose.Types.ObjectId[];
  firstPlayer: 0 | 1;
  invitedBy?: mongoose.Types.ObjectId;
  inviteExpiresAt?: Date;
  currentTurnUserId?: mongoose.Types.ObjectId | null;
  winnerUserId?: mongoose.Types.ObjectId | null;
  isDraw?: boolean;
  cooperative?: boolean;
  state: Record<string, unknown>;
  scores: Record<string, number>;
  /** Games won across rematches. */
  series: Record<string, number>;
  matchNumber: number;
  /** Bumped by every state change. Writes only succeed against the version they were computed from. */
  version: number;
  /** Recent client move ids, so a retried move is acknowledged instead of applied twice. */
  processedMoveIds: string[];
  timer: GameTimer | null;
  canvas: GameStroke[];
  rematchVotes: string[];
  endedBy?: mongoose.Types.ObjectId;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type IGameSession = GameSessionData & Document;

const gameSessionSchema = new Schema<GameSessionData>(
  {
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, index: true },
    gameType: { type: String, enum: [...GAME_TYPES], required: true, index: true },
    status: {
      type: String,
      enum: ['pending', 'active', 'completed', 'abandoned', 'declined', 'expired'],
      default: 'pending',
      index: true,
    },
    isOpen: { type: Boolean },
    players: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    firstPlayer: { type: Number, enum: [0, 1], default: 0 },
    invitedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    inviteExpiresAt: { type: Date },
    currentTurnUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    winnerUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    isDraw: { type: Boolean, default: false },
    cooperative: { type: Boolean, default: false },
    state: { type: Schema.Types.Mixed, default: {} },
    scores: { type: Schema.Types.Mixed, default: {} },
    series: { type: Schema.Types.Mixed, default: {} },
    matchNumber: { type: Number, default: 1 },
    version: { type: Number, default: 0 },
    processedMoveIds: { type: [String], default: [] },
    timer: { type: Schema.Types.Mixed, default: null },
    canvas: { type: [Schema.Types.Mixed], default: [] } as never,
    rematchVotes: { type: [String], default: [] },
    endedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    startedAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true, minimize: false },
);

// Two phones inviting at the same instant must end up in one game, not two.
gameSessionSchema.index(
  { coupleId: 1, gameType: 1 },
  { unique: true, partialFilterExpression: { isOpen: true }, name: 'one_open_session_per_game' },
);

export const GameSessionModel = mongoose.model<GameSessionData>('GameSession', gameSessionSchema);
