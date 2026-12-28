import { Phone, PhoneOff, Video } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { useCouple } from '../../hooks/useCouple';
import { useLayout } from '../../hooks/useLayout';
import { acceptCall, endCall } from '../../services/calls';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';
import { Avatar } from '../ui/Avatar';
import { PressableScale } from '../ui/PressableScale';

const clock = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

/** Rings on whatever screen the user happens to be. */
export const CallHost: React.FC = () => {
  const { theme } = useTheme();
  const { insets, gutter } = useLayout();
  const dispatch = useAppDispatch();
  const call = useAppSelector((s) => s.call.current);
  const { partner } = useCouple();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!call?.connectedAt) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [call?.connectedAt]);

  if (!call) return null;
  const Icon = call.type === 'video' ? Video : Phone;
  const status =
    call.phase === 'incoming'
      ? `is ${call.type === 'video' ? 'video calling' : 'calling'} you`
      : call.phase === 'calling'
        ? 'Ringing…'
        : `Connected ${clock(now - (call.connectedAt ?? now))}`;

  return (
    <Animated.View
      entering={FadeInUp.duration(240)}
      exiting={FadeOutUp.duration(180)}
      accessibilityLiveRegion="assertive"
      style={[styles.card, Shadows.soft, { top: insets.top + 10, left: gutter, right: gutter, backgroundColor: theme.gradients.night[0] }]}
    >
      <Avatar name={partner.name} uri={partner.avatarUrl} size={44} pulsing={call.phase !== 'connected'} />
      <View style={styles.words}>
        <Text style={styles.name} numberOfLines={1}>
          {partner.name}
        </Text>
        <Text style={styles.status}>{status}</Text>
      </View>
      {call.phase === 'incoming' && (
        <PressableScale accessibilityLabel="Accept call" onPress={() => acceptCall(dispatch, call)} style={[styles.round, { backgroundColor: '#1F9D6B' }]}>
          <Icon size={19} color="#FFFFFF" />
        </PressableScale>
      )}
      <PressableScale
        accessibilityLabel={call.phase === 'incoming' ? 'Decline call' : 'End call'}
        onPress={() => endCall(dispatch, call)}
        style={[styles.round, { backgroundColor: '#D13A5E' }]}
      >
        <PhoneOff size={19} color="#FFFFFF" />
      </PressableScale>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: Radii.xl },
  words: { flex: 1 },
  name: { ...Typography.h3, color: '#FFFFFF' },
  status: { ...Typography.caption, color: '#E3D0EE' },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
