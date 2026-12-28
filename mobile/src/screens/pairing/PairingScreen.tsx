import { Check, LogOut, Share2, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Share, Text, View } from 'react-native';
import { HeartThread } from '../../components/live/HeartThread';
import { Avatar } from '../../components/ui/Avatar';
import { Card } from '../../components/ui/Card';
import { CustomInput } from '../../components/ui/CustomInput';
import { DateField } from '../../components/ui/DateField';
import { GradientButton } from '../../components/ui/GradientButton';
import { HeartShape } from '../../components/ui/Hearts';
import { IconButton } from '../../components/ui/IconButton';
import { Screen } from '../../components/ui/Screen';
import { SectionTitle, TabHeader } from '../../components/ui/ScreenHeader';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { useResource } from '../../hooks/useResource';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { api, errorMessage } from '../../services/api';
import { haptic } from '../../services/haptics';
import { signOut } from '../../services/session';
import { toast } from '../../services/toast';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';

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
  const [code, setCode] = useState('');
  const [since, setSince] = useState<Date | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [threadWidth, setThreadWidth] = useState(0);

  useSocketEvent<PairingRequest>('pairing:request', (request) => {
    haptic('heartbeat');
    toast(`${request.senderId.displayName} wants to connect with you`, 'love');
    reload();
  });
  useSocketEvent('pairing:rejected', () => {
    toast('Your request was declined');
    reload();
  });

  const send = async () => {
    if (!code.trim()) return setError("Enter your partner's code.");
    setError('');
    setBusy(true);
    try {
      await api.post('/couples/pair/request', { inviteCode: code.trim(), relationshipStartDate: since?.toISOString() });
      haptic('success');
      setCode('');
      reload();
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
      onRefresh={refresh}
      refreshing={refreshing}
      header={
        <TabHeader
          title="Find each other"
          subtitle="Link your two hearts to open your shared space"
          right={
            <IconButton label="Sign out" onPress={() => signOut(dispatch)}>
              <LogOut size={18} color={theme.colors.text} />
            </IconButton>
          }
        />
      }
    >
      {incoming.map((request) => (
        <Card key={request._id} variant="rose" style={styles.request}>
          <Avatar name={request.senderId.displayName} uri={request.senderId.avatarUrl} size={48} pulsing />
          <View style={styles.flex}>
            <Text style={styles.name}>{request.senderId.displayName}</Text>
            <Text style={styles.muted}>wants to be here with you</Text>
          </View>
          <IconButton label="Decline" onPress={() => respond(request._id, 'reject')}>
            <X size={18} color={theme.colors.textSecondary} />
          </IconButton>
          <IconButton label="Accept" onPress={() => respond(request._id, 'accept')}>
            <Check size={19} color={theme.colors.success} />
          </IconButton>
        </Card>
      ))}

      <Card>
        <View style={styles.pair}>
          <Avatar name={user?.displayName} uri={user?.avatarUrl} size={58} tone="violet" />
          <View style={styles.flex} onLayout={(event) => setThreadWidth(event.nativeEvent.layout.width)}>
            {threadWidth > 0 && <HeartThread width={threadWidth} state={outgoing ? 'searching' : 'loose'} />}
          </View>
          {outgoing ? (
            <Avatar name={outgoing.receiverId.displayName} uri={outgoing.receiverId.avatarUrl} size={58} pulsing />
          ) : (
            <View style={styles.unknown}>
              <HeartShape size={22} color={theme.colors.blush} />
            </View>
          )}
        </View>
        <Text style={styles.caption}>
          {outgoing ? `Waiting for ${outgoing.receiverId.displayName} to accept` : 'Give this code to your partner'}
        </Text>
        <Text style={styles.code} selectable accessibilityLabel={`Your code is ${user?.inviteCode}`} adjustsFontSizeToFit numberOfLines={1}>
          {user?.inviteCode}
        </Text>
        <GradientButton
          title="Share my code"
          variant="soft"
          icon={<Share2 size={16} color={theme.colors.violetInk} />}
          onPress={() => Share.share({ message: `Join me on Together. My code is ${user?.inviteCode}` }).catch(() => {})}
        />
      </Card>

      {!outgoing && (
        <>
          <SectionTitle title="Or enter theirs" />
          <Card style={styles.form}>
            <CustomInput label="Partner's code" placeholder="TGR-3107" value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} error={error} onSubmitEditing={send} />
            <DateField label="Together since (optional)" value={since} onChange={setSince} max={new Date()} placeholder="The day it all began" />
            <GradientButton title="Connect hearts" onPress={send} loading={busy} />
          </Card>
        </>
      )}
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  request: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  name: { ...Typography.h3, color: theme.colors.text },
  muted: { ...Typography.caption, color: theme.colors.textSecondary },
  pair: { flexDirection: 'row', alignItems: 'center' },
  unknown: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: { ...Typography.label, fontWeight: '500', textAlign: 'center', color: theme.colors.textSecondary, marginTop: 14 },
  code: { ...Typography.display, letterSpacing: 4, textAlign: 'center', color: theme.colors.text, marginVertical: 8 },
  form: { gap: 16 },
}));
