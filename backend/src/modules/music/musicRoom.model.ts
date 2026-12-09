import mongoose, { Document, Schema } from 'mongoose';

export interface IMusicRoom extends Document {
  coupleId: mongoose.Types.ObjectId;
  currentTrack?: {
    id: string;
    title: string;
    artist: string;
    artworkUrl?: string;
    durationSec: number;
    source: 'spotify' | 'demo' | 'authorized';
    uri?: string;
  };
  isPlaying: boolean;
  positionSec: number;
  lastSyncedAt: Date;
  recentlyPlayed: Array<{
    id: string;
    title: string;
    artist: string;
    artworkUrl?: string;
    playedAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const musicRoomSchema = new Schema<IMusicRoom>(
  {
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, unique: true, index: true },
    currentTrack: {
      id: String,
      title: String,
      artist: String,
      artworkUrl: String,
      durationSec: Number,
      source: { type: String, enum: ['spotify', 'demo', 'authorized'], default: 'demo' },
      uri: String,
    },
    isPlaying: { type: Boolean, default: false },
    positionSec: { type: Number, default: 0 },
    lastSyncedAt: { type: Date, default: Date.now },
    recentlyPlayed: [
      {
        id: String,
        title: String,
        artist: String,
        artworkUrl: String,
        playedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

export const MusicRoomModel = mongoose.model<IMusicRoom>('MusicRoom', musicRoomSchema);
