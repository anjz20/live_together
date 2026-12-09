import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../utils/appError';
import { IUser, UserModel } from '../users/user.model';

function generateInviteCode(): string {
  return `TG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export function signTokens(user: IUser): { accessToken: string; refreshToken: string } {
  const payload = {
    userId: user._id.toString(),
    email: user.email,
    coupleId: user.coupleId?.toString(),
  };

  const accessToken = jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'],
  });
  const refreshToken = jwt.sign({ userId: user._id.toString() }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as jwt.SignOptions['expiresIn'],
  });

  return { accessToken, refreshToken };
}

export async function signup(input: {
  email: string;
  username: string;
  password: string;
  displayName: string;
}) {
  const existingEmail = await UserModel.findOne({ email: input.email.toLowerCase() });
  if (existingEmail) throw new AppError('Email is already registered', 409, 'EMAIL_EXISTS');

  const existingUsername = await UserModel.findOne({ username: input.username.toLowerCase() });
  if (existingUsername) throw new AppError('Username is already taken', 409, 'USERNAME_EXISTS');

  const passwordHash = await bcrypt.hash(input.password, 12);
  let inviteCode = generateInviteCode();
  while (await UserModel.exists({ inviteCode })) {
    inviteCode = generateInviteCode();
  }

  const user = await UserModel.create({
    email: input.email.toLowerCase(),
    username: input.username.toLowerCase(),
    passwordHash,
    displayName: input.displayName,
    inviteCode,
  });

  const tokens = signTokens(user);
  user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
  await user.save();

  return {
    user: {
      id: user._id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      inviteCode: user.inviteCode,
      coupleId: user.coupleId,
      avatarUrl: user.avatarUrl,
    },
    ...tokens,
  };
}

export async function login(email: string, password: string) {
  const user = await UserModel.findOne({ email: email.toLowerCase() });
  if (!user || !user.passwordHash) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const tokens = signTokens(user);
  user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
  user.isOnline = true;
  user.lastSeen = new Date();
  await user.save();

  return {
    user: {
      id: user._id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      inviteCode: user.inviteCode,
      coupleId: user.coupleId,
      avatarUrl: user.avatarUrl,
    },
    ...tokens,
  };
}

export async function googleSignIn(input: {
  idToken: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
}) {
  let user = await UserModel.findOne({ email: input.email.toLowerCase() });
  if (!user) {
    let inviteCode = generateInviteCode();
    while (await UserModel.exists({ inviteCode })) {
      inviteCode = generateInviteCode();
    }
    const baseUsername = input.email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20) || 'user';
    const username = `${baseUsername}_${crypto.randomBytes(2).toString('hex')}`;
    user = await UserModel.create({
      email: input.email.toLowerCase(),
      username,
      googleId: input.idToken.slice(0, 32),
      displayName: input.displayName,
      avatarUrl: input.avatarUrl || '',
      inviteCode,
    });
  }

  const tokens = signTokens(user);
  user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
  user.isOnline = true;
  user.lastSeen = new Date();
  await user.save();

  return {
    user: {
      id: user._id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      inviteCode: user.inviteCode,
      coupleId: user.coupleId,
      avatarUrl: user.avatarUrl,
    },
    ...tokens,
  };
}

export async function refreshAccessToken(refreshToken: string) {
  let decoded: { userId: string };
  try {
    decoded = jwt.verify(refreshToken, env.jwtRefreshSecret) as { userId: string };
  } catch {
    throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
  }

  const user = await UserModel.findById(decoded.userId);
  if (!user || !user.refreshTokenHash) {
    throw new AppError('Session expired', 401, 'SESSION_EXPIRED');
  }

  const match = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!match) {
    throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
  }

  const tokens = signTokens(user);
  user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
  await user.save();

  return tokens;
}

export async function forgotPassword(email: string) {
  const user = await UserModel.findOne({ email: email.toLowerCase() });
  if (!user) {
    return { message: 'If an account exists, a reset code has been sent.' };
  }
  const resetToken = crypto.randomInt(100000, 999999).toString();
  user.resetPasswordToken = await bcrypt.hash(resetToken, 10);
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  return {
    message: 'If an account exists, a reset code has been sent.',
    ...(env.nodeEnv === 'development' ? { devResetCode: resetToken } : {}),
  };
}

export async function resetPassword(token: string, newPassword: string) {
  const users = await UserModel.find({ resetPasswordExpires: { $gt: new Date() } });
  for (const user of users) {
    if (user.resetPasswordToken && (await bcrypt.compare(token, user.resetPasswordToken))) {
      user.passwordHash = await bcrypt.hash(newPassword, 12);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
      return { message: 'Password reset successfully' };
    }
  }
  throw new AppError('Invalid or expired reset code', 400, 'INVALID_RESET_CODE');
}
