import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Share } from 'react-native';
import { AppDispatch } from '../store';
import { OpenedInvite, setOpenedInvite } from '../store/inviteSlice';
import { api, API_BASE_URL } from './api';

export interface InviteLink {
  token: string;
  url: string;
  expiresAt: string;
}

const WAITING_KEY = 'openedInvite';
const ANSWERED_KEY = 'answeredInvite';

/** Finds the invitation in `together://invite/…`, in the web link, or in a whole message pasted around it. */
export function inviteToken(text: string): string | null {
  return /(?:together:\/\/|\/)invite\/([\w-]{22})(?![\w-])/.exec(text)?.[1] ?? null;
}

/** Everything the partner needs in one message. The code still works where links do not. */
export function shareInvite(link: InviteLink, code?: string): Promise<unknown> {
  return Share.share({ message: `Come be with me on Together: ${link.url}\n\nOr enter my code in the app: ${code}` });
}

/** Looks an invitation up and keeps it until it is answered, through signing up and restarts. */
export async function openInvite(dispatch: AppDispatch, token: string): Promise<void> {
  await AsyncStorage.setItem(WAITING_KEY, token).catch(() => {});
  // Without an account yet, so without the signed-in client.
  const res = await axios.get(`${API_BASE_URL}/couples/invites/${token}`, { timeout: 15000 });
  const { inviterId, inviterName, avatarUrl } = res.data.data;
  dispatch(setOpenedInvite({ token, inviterId, inviterName, avatarUrl }));
}

export const waitingInvite = () => AsyncStorage.getItem(WAITING_KEY).catch(() => null);
/** Android hands an app its first link again when it is reopened from recents. */
export const wasAnswered = async (token: string) => (await AsyncStorage.getItem(ANSWERED_KEY).catch(() => null)) === token;

/** `answered` stops the same link from asking again. Without it, tapping the link brings the question back. */
export async function closeInvite(dispatch: AppDispatch, token: string, answered: boolean): Promise<void> {
  dispatch(setOpenedInvite(null));
  await AsyncStorage.removeItem(WAITING_KEY).catch(() => {});
  if (answered) await AsyncStorage.setItem(ANSWERED_KEY, token).catch(() => {});
}

/** The server then pairs both phones through `couple:paired`. */
export const acceptInvite = (invite: OpenedInvite) => api.post(`/couples/invites/${invite.token}/accept`);
