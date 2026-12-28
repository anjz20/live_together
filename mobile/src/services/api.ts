import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { SERVER_ORIGIN } from '../config/server';

export const API_BASE_URL = `${SERVER_ORIGIN}/api`;

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  await AsyncStorage.multiSet([
    ['accessToken', accessToken],
    ['refreshToken', refreshToken],
  ]);
}

let onSessionExpired: () => void = () => {};
export function setSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler;
}

let refreshing: Promise<string | null> | null = null;

/**
 * Exchanges the refresh token, once, however many callers need it at the same time.
 * Being offline is not the same as being signed out: tokens are only dropped when the server rejects them.
 */
export function refreshSession(): Promise<string | null> {
  refreshing ??= (async () => {
    const refreshToken = await AsyncStorage.getItem('refreshToken');
    if (!refreshToken) return null;
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken }, { timeout: 15000 });
      const { accessToken, refreshToken: next } = res.data.data;
      await saveTokens(accessToken, next);
      return accessToken as string;
    } catch (error: any) {
      if (error?.response) {
        await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
        onSessionExpired();
      }
      return null;
    }
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

const PREVIEW_MESSAGE = 'This is a preview. Sign in with your partner to do this.';

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // Without a token this is the "Skip login" preview, which has no couple to read or write.
  else if (!config.url?.startsWith('/auth/')) throw new Error(PREVIEW_MESSAGE);
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && original && !original._retry && !original.url?.startsWith('/auth/')) {
      original._retry = true;
      const accessToken = await refreshSession();
      if (accessToken) {
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  },
);

/** Uploads are stored as server paths ("/uploads/…"); images need the full address. */
export function mediaUri(path?: string | null): string | undefined {
  if (!path) return undefined;
  return path.startsWith('/') ? `${SERVER_ORIGIN}${path}` : path;
}

export function errorMessage(error: any, fallback: string): string {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message === PREVIEW_MESSAGE) return PREVIEW_MESSAGE;
  return error?.request ? "Can't reach your little world. Check your connection." : fallback;
}
