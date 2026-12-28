import { Response, NextFunction } from 'express';
import { broadcastLiveState } from '../../realtime/live.service';
import { AuthenticatedRequest } from '../../types/express';
import { AppError } from '../../utils/appError';
import { UserModel } from './user.model';

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await UserModel.findById(req.user!.userId).select('-passwordHash -refreshTokenHash -resetPasswordToken');
    if (!user) {
      return next(new AppError('User not found', 404, 'USER_NOT_FOUND'));
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { displayName, username, bio, avatarUrl } = req.body;
    if (username) {
      const existing = await UserModel.findOne({ username: username.toLowerCase(), _id: { $ne: req.user!.userId } });
      if (existing) {
        return next(new AppError('Username is already taken', 409, 'USERNAME_TAKEN'));
      }
    }

    const updated = await UserModel.findByIdAndUpdate(
      req.user!.userId,
      {
        ...(displayName !== undefined ? { displayName } : {}),
        ...(username !== undefined ? { username: username.toLowerCase() } : {}),
        ...(bio !== undefined ? { bio } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
      },
      { new: true },
    ).select('-passwordHash -refreshTokenHash -resetPasswordToken');

    // The partner sees the new name or picture right away.
    if (req.user!.coupleId) broadcastLiveState(req.user!.coupleId);
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

export async function updatePreferences(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { theme, notifications } = req.body;
    const user = await UserModel.findById(req.user!.userId);
    if (!user) {
      return next(new AppError('User not found', 404, 'USER_NOT_FOUND'));
    }
    if (theme) user.preferences.theme = theme;
    if (notifications) {
      user.preferences.notifications = { ...user.preferences.notifications, ...notifications };
    }
    await user.save();
    res.json({ success: true, data: user.preferences });
  } catch (error) {
    next(error);
  }
}

export async function registerFcmToken(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await UserModel.findByIdAndUpdate(req.user!.userId, { $addToSet: { fcmTokens: req.body.token } });
    res.json({ success: true, message: 'FCM token registered' });
  } catch (error) {
    next(error);
  }
}

export async function uploadAvatar(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) {
      return next(new AppError('No image file uploaded', 400, 'NO_FILE'));
    }
    const avatarUrl = `/uploads/${req.file.filename}`;
    const user = await UserModel.findByIdAndUpdate(
      req.user!.userId,
      { avatarUrl },
      { new: true },
    ).select('-passwordHash -refreshTokenHash -resetPasswordToken');
    if (req.user!.coupleId) broadcastLiveState(req.user!.coupleId);
    res.json({ success: true, data: { avatarUrl, user } });
  } catch (error) {
    next(error);
  }
}

export async function deleteAccount(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await UserModel.findByIdAndDelete(req.user!.userId);
    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    next(error);
  }
}
