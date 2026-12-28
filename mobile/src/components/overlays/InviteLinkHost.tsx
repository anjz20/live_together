import React, { useCallback, useEffect, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { errorMessage } from '../../services/api';
import { haptic } from '../../services/haptics';
import { acceptInvite, closeInvite, inviteToken, openInvite, waitingInvite, wasAnswered } from '../../services/invites';
import { PREVIEW_USER_ID } from '../../services/session';
import { toast } from '../../services/toast';
import { createStyles } from '../../theme/createStyles';
import { Typography } from '../../theme/tokens';
import { Avatar } from '../ui/Avatar';
import { GradientButton } from '../ui/GradientButton';
import { Sheet } from '../ui/Sheet';

/** Catches invitation links, and asks once there is an account to connect. Opening a link never pairs anyone by itself. */
export const InviteLinkHost: React.FC = () => {
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const invite = useAppSelector((s) => s.invite.opened);
  const user = useAppSelector((s) => s.auth.user);
  const partner = useAppSelector((s) => s.couple.partner);
  const coupleId = useAppSelector((s) => s.couple.id ?? s.auth.user?.coupleId ?? null);
  const [busy, setBusy] = useState(false);
  const signedIn = Boolean(user) && user?.id !== PREVIEW_USER_ID;
  const paired = signedIn && Boolean(coupleId);
  const own = Boolean(invite) && invite?.inviterId === user?.id;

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

  useEffect(() => {
    if (!invite || !signedIn) return;
    if (own) {
      closeInvite(dispatch, invite.token, false);
      toast('This is your own invitation. Send it to your partner.');
    } else if (paired) {
      closeInvite(dispatch, invite.token, true);
      toast(partner ? `You are already connected with ${partner.displayName}` : 'You are already connected with someone');
    }
  }, [dispatch, invite, own, paired, partner, signedIn]);

  if (!invite) return null;

  const accept = async () => {
    setBusy(true);
    try {
      await acceptInvite(invite);
      haptic('heartbeat');
      closeInvite(dispatch, invite.token, true);
      toast(`You and ${invite.inviterName} are connected`, 'love');
    } catch (error: any) {
      haptic('warning');
      toast(errorMessage(error, 'Could not connect you. Try again.'), 'error');
      if (error?.response?.status === 404) closeInvite(dispatch, invite.token, true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet visible={signedIn && !paired && !own} title="You have an invitation" onClose={() => closeInvite(dispatch, invite.token, false)}>
      <View style={styles.who}>
        <Avatar name={invite.inviterName} uri={invite.avatarUrl} size={76} />
        <Text style={styles.name}>{invite.inviterName}</Text>
        <Text style={styles.text}>Connect, and the two of you share one private space. You can only be connected with one person.</Text>
      </View>
      <GradientButton title={`Connect with ${invite.inviterName}`} loading={busy} onPress={accept} />
      <GradientButton title="Not now" variant="ghost" onPress={() => closeInvite(dispatch, invite.token, false)} />
    </Sheet>
  );
};

const useStyles = createStyles((theme) => ({
  who: { alignItems: 'center', gap: 6, paddingBottom: 6 },
  name: { ...Typography.h1, fontWeight: '400', color: theme.colors.text, marginTop: 8, textAlign: 'center' },
  text: { ...Typography.body, color: theme.colors.textSecondary, textAlign: 'center' },
}));
