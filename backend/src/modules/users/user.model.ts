import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  username: string;
  passwordHash?: string;
  googleId?: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  inviteCode: string;
  coupleId?: mongoose.Types.ObjectId;
  isOnline: boolean;
  lastSeen: Date;
  fcmTokens: string[];
  preferences: {
    theme: 'light' | 'dark' | 'system';
    notifications: {
      messages: boolean;
      calls: boolean;
      games: boolean;
      anniversary: boolean;
    };
  };
  blockedUsers: mongoose.Types.ObjectId[];
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  refreshTokenHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String },
    googleId: { type: String, index: true, sparse: true },
    displayName: { type: String, required: true, trim: true },
    bio: { type: String, maxlength: 240, default: '' },
    avatarUrl: { type: String, default: '' },
    inviteCode: { type: String, required: true, unique: true, uppercase: true, index: true },
    coupleId: { type: Schema.Types.ObjectId, ref: 'Couple', index: true },
    isOnline: { type: Boolean, default: false },
    lastSeen: { type: Date, default: Date.now },
    fcmTokens: [{ type: String }],
    preferences: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
      notifications: {
        messages: { type: Boolean, default: true },
        calls: { type: Boolean, default: true },
        games: { type: Boolean, default: true },
        anniversary: { type: Boolean, default: true },
      },
    },
    blockedUsers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    refreshTokenHash: { type: String },
  },
  { timestamps: true },
);

export const UserModel = mongoose.model<IUser>('User', userSchema);
