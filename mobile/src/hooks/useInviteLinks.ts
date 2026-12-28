import { useCallback, useEffect } from 'react';
import { Linking } from 'react-native';
import { errorMessage } from '../services/api';
import { closeInvite, inviteToken, openInvite, waitingInvite, wasAnswered } from '../services/invites';
import { toast } from '../services/toast';
import { useAppDispatch } from './useAppStore';

/** Catches invitation links from the very first moment, also while the app is still opening or being introduced. */
export function useInviteLinks(): void {
  const dispatch = useAppDispatch();
  const look = useCallback(
    async (token: string, tapped: boolean) => {
      try {
        await openInvite(dispatch, token);
      } catch (error: any) {
        // Offline keeps it for the next start. An answer means the link is over.
        if (error?.response) closeInvite(dispatch, token, true);
        if (tapped) toast(errorMessage(error, 'Could not open the invitation'), 'error');
      }
    },
    [dispatch],
  );

  useEffect(() => {
    const listener = Linking.addEventListener('url', ({ url }) => {
      const token = inviteToken(url);
      if (token) look(token, true);
    });
    (async () => {
      const first = inviteToken((await Linking.getInitialURL().catch(() => null)) ?? '');
      if (first && !(await wasAnswered(first))) return look(first, true);
      const waiting = await waitingInvite();
      if (waiting) look(waiting, false);
    })();
    return () => listener.remove();
  }, [look]);

}
