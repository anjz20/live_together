import mongoose, { Document, Schema } from 'mongoose';

export interface IPlaylist extends Document {
  coupleId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  tracks: Array<{
    id: string;
    title: string;
    artist: string;
    artworkUrl?: string;
    durationSec: number;
    source: 'spotify' | 'demo' | 'authorized';
    uri?: string;
    addedBy: mongoose.Types.ObjectId;
    addedAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const playlistSchema = new Schema<IPlaylist>(
  {
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, maxlength: 240 },
    tracks: [
      {
        id: { type: String, required: true },
        title: { type: String, required: true },
        artist: { type: String, required: true },
        artworkUrl: String,
        durationSec: { type: Number, default: 180 },
        source: { type: String, enum: ['spotify', 'demo', 'authorized'], default: 'demo' },
        uri: String,
        addedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        addedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

export const PlaylistModel = mongoose.model<IPlaylist>('Playlist', playlistSchema);
