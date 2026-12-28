import { Check, LogOut, Send, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { HeartThread } from '../../components/live/HeartThread';
import { Avatar } from '../../components/ui/Avatar';
import { Card } from '../../components/ui/Card';
import { CustomInput } from '../../components/ui/CustomInput';
import { DateField } from '../../components/ui/DateField';
import { GradientButton } from '../../components/ui/GradientButton';
import { IconButton } from '../../components/ui/IconButton';
import { Screen } from '../../components/ui/Screen';
import { SectionTitle, TabHeader } from '../../components/ui/ScreenHeader';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { useResource } from '../../hooks/useResource';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { api, errorMessage } from '../../services/api';
import { haptic } from '../../services/haptics';
import { InviteLink, inviteToken, openInvite, shareInvite } from '../../services/invites';
import { signOut } from '../../services/session';
import { toast } from '../../services/toast';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { formatDate } from '../../utils/dates';

interface PairingRequest {
  _id: string;
  senderId: { _id: string; displayName: string; avatarUrl?: string };
  receiverId: { _id: string; displayName: string; avatarUrl?: string };
}

export const PairingScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { data: requests, reload, refresh, refreshing } = useResource<PairingRequest[]>('/couples/pair/requests', []);
  const { data: link, setData: setLink } = useResource<InviteLink | null>('/couples/invites', null);
  const [code, setCode] = useState('');
  const [since, setSince] = useState<Date | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [threadWidth, setThreadWidth] = useState(0);
  const pasted = inviteToken(code);

  useSocketEvent<PairingRequest>('pairing:request', (request) => {
    haptic('heartbeat');
    toast(`${request.senderId.displayName} wants to connect with you`, 'love');
    reload();
  });
  useSocketEvent('pairing:rejected', () => {
    toast('Your request was declined');
    reload();
  });

  const invite = async () => {
    setInviting(true);
    try {
      const res = await api.post('/couples/invites');
      setLink(res.data.data);
      setInviting(false);
      await shareInvite(res.data.data, user?.inviteCode);
    } catch (err) {
      setInviting(false);
      toast(errorMessage(err, 'Could not make your link. Try again.'), 'error');
    }
  };

  const turnOff = async () => {
    try {
      await api.delete('/couples/invites');
      setLink(null);
      toast('The link no longer works');
    } catch (err) {
      toast(errorMessage(err, 'Could not turn it off. Try again.'), 'error');
    }
  };

  const send = async () => {
    if (!code.trim()) return setError("Enter your partner's code, or paste their link.");
    setError('');
    setBusy(true);
    try {
      if (pasted) await openInvite(dispatch, pasted);
      else {
        await api.post('/couples/pair/request', { inviteCode: code.trim(), relationshipStartDate: since?.toISOString() });
        haptic('success');
        reload();
      }
      setCode('');
    } catch (err) {
      haptic('warning');
      setError(errorMessage(err, 'Could not send your request. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  // Accepting opens the shared app through the server's `couple:paired` event, on both phones at once.
  const respond = async (id: string, action: 'accept' | 'reject') => {
    try {
      await api.post(`/couples/pair/requests/${id}/respond`, { action });
    } catch (err) {
      toast(errorMessage(err, 'That did not work. Try again.'), 'error');
    }
    reload();
  };

  const outgoing = requests.find((request) => request.senderId?._id === user?.id);
  const incoming = requests.filter((request) => request.receiverId?._id === user?.id);

  return (
    <Screen
      painted
      gap={26}
      onRefresh={refresh}
      refreshing={refreshing}
      header={
        <TabHeader
          title="Invite your partner"
          right={
            <IconButton label="Sign out" onPress={() => signOut(dispatch)}>
              <LogOut size={18} color={theme.colors.text} />
            </IconButton>
          }
        />
      }
    >
      {incoming.map((request) => (
        <Card key={request._id} style={styles.request}>
          <Avatar name={request.senderId.displayName} uri={request.senderId.avatarUrl} size={48} pulsing />
          <View style={styles.flex}>
            <Text style={styles.name}>{request.senderId.displayName}</Text>
            <Text style={styles.muted}>wants to connect with you</Text>
          </View>
          <IconButton label="Decline" onPress={() => respond(request._id, 'reject')}>
            <X size={18} color={theme.colors.textSecondary} />
          </IconButton>
          <IconButton label="Accept" onPress={() => respond(request._id, 'accept')}>
            <Check size={19} color={theme.colors.success} />
          </IconButton>
        </Card>
      ))}

      <View>
        <Text style={styles.lead}>
          {outgoing ? `Waiting for ${outgoing.receiverId.displayName} to accept.` : 'Send a link. When they open it, you are connected.'}
        </Text>
        {outgoing && (
          <View style={styles.pair}>
            <Avatar name={user?.displayName} uri={user?.avatarUrl} size={52} tone="violet" />
            <View style={styles.flex} onLayout={(event) => setThreadWidth(event.nativeEvent.layout.width)}>
              {threadWidth > 0 && <HeartThread width={threadWidth} state="searching" />}
            </View>
            <Avatar name={outgoing.receiverId.displayName} uri={outgoing.receiverId.avatarUrl} size={52} pulsing />
          </View>
        )}
        <GradientButton title={link ? 'Send the link again' : 'Send an invitation link'} icon={<Send size={17} color={theme.colors.white} />} loading={inviting} onPress={invite} style={styles.send} />
        <Text style={styles.note}>
          {link ? `It works for one person, until ${formatDate(link.expiresAt)}. ` : 'It works for one person, for seven days.'}
          {link && (
            <Text style={styles.off} onPress={turnOff} accessibilityRole="button" suppressHighlighting>
              Turn it off
            </Text>
          )}
        </Text>
      </View>

      <View style={styles.codeRow}>
        <Text style={styles.codeLabel}>Your code</Text>
        <Text style={styles.code} selectable accessibilityLabel={`Your code is ${user?.inviteCode}`} adjustsFontSizeToFit numberOfLines={1}>
          {user?.inviteCode}
        </Text>
      </View>

      {!outgoing && (
        <View style={styles.form}>
          <SectionTitle title="Did they invite you?" />
          <CustomInput label="Their code or link" placeholder="TGR-3107" value={code} onChangeText={setCode} autoCapitalize="none" autoCorrect={false} error={error} onSubmitEditing={send} />
          {!pasted && <DateField label="Together since (optional)" value={since} onChange={setSince} max={new Date()} placeholder="The day it all began" />}
          <GradientButton title={pasted ? 'Open the invitation' : 'Ask to connect'} variant="soft" onPress={send} loading={busy} />
        </View>
      )}
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  request: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  name: { ...Typography.h3, color: theme.colors.text },
  muted: { ...Typography.caption, color: theme.colors.textSecondary },
  lead: { ...Typography.display, fontSize: 25, lineHeight: 34, fontWeight: '400', color: theme.colors.text },
  pair: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  send: { marginTop: 22 },
  note: { ...Typography.label, fontWeight: '400', textAlign: 'center', color: theme.colors.textSecondary, marginTop: 12 },
  off: { fontWeight: '600', color: theme.colors.roseInk },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: theme.isDark ? '#5C4468' : '#DDCBD8',
  },
  codeLabel: { ...Typography.body, color: theme.colors.textSecondary },
  code: { ...Typography.h1, fontWeight: '400', letterSpacing: 3, color: theme.colors.text, flexShrink: 1 },
  form: { gap: 16 },
}));
