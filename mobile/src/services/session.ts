import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppDispatch } from '../store';
import { clearAuth, setAuthLoading, setAuthUser, UserProfile } from '../store/authSlice';
import { setCoupleData } from '../store/coupleSlice';
import { api, saveTokens } from './api';
import { disconnectSocket } from './socket';

/** Local-only account behind "Skip login". It has no token, so nothing it shows is ever live. */
export const PREVIEW_USER_ID = 'demo';

const toProfile = (raw: any): UserProfile => ({
  id: raw.id ?? raw._id,
  email: raw.email,
  username: raw.username,
  displayName: raw.displayName,
  inviteCode: raw.inviteCode,
  coupleId: raw.coupleId ?? null,
  avatarUrl: raw.avatarUrl,
  bio: raw.bio,
});

export async function signIn(dispatch: AppDispatch, path: '/auth/login' | '/auth/signup', body: object): Promise<void> {
  const res = await api.post(path, body);
  const { user, accessToken, refreshToken } = res.data.data;
  await saveTokens(accessToken, refreshToken);
  dispatch(setAuthUser(toProfile(user)));
}

/** Picks up where the user left off when the app is opened again. */
export async function restoreSession(dispatch: AppDispatch): Promise<void> {
  try {
    if (await AsyncStorage.getItem('accessToken')) {
      const res = await api.get('/users/me');
      dispatch(setAuthUser(toProfile(res.data.data)));
      return;
    }
  } catch {
    // Offline or expired: fall through to the sign-in screen.
  }
  dispatch(setAuthLoading(false));
}

export async function loadCouple(dispatch: AppDispatch, userId: string): Promise<string | null> {
  const res = await api.get('/couples/me');
  const couple = res.data.data;
  if (!couple) return null;
  dispatch(
    setCoupleData({
      id: couple._id,
      relationshipStartDate: couple.relationshipStartDate,
      anniversaryDate: couple.anniversaryDate,
      partner: couple.members?.find((member: any) => member._id !== userId) ?? null,
    }),
  );
  return couple._id;
}

export async function signOut(dispatch: AppDispatch): Promise<void> {
  await api.post('/auth/logout').catch(() => {});
  disconnectSocket();
  await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
  dispatch(clearAuth());
}
