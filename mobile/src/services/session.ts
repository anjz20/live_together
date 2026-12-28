import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppDispatch } from '../store';
import { clearAuth, setAuthLoading, setAuthUser, UserProfile } from '../store/authSlice';
import { setCoupleData } from '../store/coupleSlice';
import { api, saveTokens } from './api';
import { disconnectSocket } from './socket';

/** Local-only account behind "Skip login". It has no token, so nothing it shows is ever live. */
export const PREVIEW_USER_ID = 'demo';
const PROFILE_KEY = 'profile';

const toProfile = (raw: any): UserProfile => ({
  id: raw.id ?? raw._id,
  email: raw.email,
  username: raw.username,
  displayName: raw.displayName,
  inviteCode: raw.inviteCode,
  coupleId: raw.coupleId ?? null,
  avatarUrl: raw.avatarUrl,
  bio: raw.bio,
  preferences: raw.preferences,
});

/** Shows this profile everywhere and remembers it, so the app can open without a connection. */
export function applyProfile(dispatch: AppDispatch, raw: any): void {
  const profile = toProfile(raw);
  dispatch(setAuthUser(profile));
  AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile)).catch(() => {});
}

export async function signIn(dispatch: AppDispatch, path: '/auth/login' | '/auth/signup', body: object): Promise<void> {
  const res = await api.post(path, body);
  const { user, accessToken, refreshToken } = res.data.data;
  await saveTokens(accessToken, refreshToken);
  applyProfile(dispatch, user);
}

export function enterPreview(dispatch: AppDispatch): void {
  dispatch(
    setAuthUser({
      id: PREVIEW_USER_ID,
      email: 'preview@together.app',
      username: 'preview',
      displayName: 'You',
      inviteCode: 'PREVIEW',
      coupleId: 'preview',
    }),
  );
}

/** Picks up where the user left off when the app is opened again. */
export async function restoreSession(dispatch: AppDispatch): Promise<void> {
  try {
    if (await AsyncStorage.getItem('accessToken')) {
      const res = await api.get('/users/me');
      applyProfile(dispatch, res.data.data);
      return;
    }
  } catch (error: any) {
    // No answer means no connection, not a bad session: open with what is known and let the socket retry.
    const saved = error?.response ? null : await AsyncStorage.getItem(PROFILE_KEY);
    if (saved) {
      dispatch(setAuthUser(JSON.parse(saved)));
      return;
    }
  }
  dispatch(setAuthLoading(false));
}

export async function loadCouple(dispatch: AppDispatch, userId: string): Promise<string | null> {
  const res = await api.get('/couples/me').catch((error) => {
    // Not being paired is an answer, not a failure.
    if (error?.response?.status === 404) return null;
    throw error;
  });
  const couple = res?.data.data;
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
  await AsyncStorage.multiRemove(['accessToken', 'refreshToken', PROFILE_KEY]);
  dispatch(clearAuth());
}
