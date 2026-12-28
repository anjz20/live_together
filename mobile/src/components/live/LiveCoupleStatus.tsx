import React, { useState } from 'react';
import { StyleProp, Text, View, ViewStyle } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useCouple } from '../../hooks/useCouple';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { describeLive, LiveMood } from '../../utils/describeLive';
import { Avatar } from '../ui/Avatar';
import { HeartThread } from './HeartThread';

const THREAD: Record<LiveMood, 'tied' | 'loose' | 'searching'> = {
  together: 'tied',
  online: 'tied',
  waiting: 'loose',
  preview: 'loose',
  reconnecting: 'searching',
};

export function useLiveDescription() {
  const { me, partner, connection, live, partnerLive } = useCouple();
  return describeLive({ connection, live, partner, partnerLive, myId: me.id });
}

interface Props {
  /** `full` leads a page. `strip` sits at the top of an activity. */
  variant?: 'full' | 'strip';
  style?: StyleProp<ViewStyle>;
}

/** Who is here, what you are doing together, and whether the connection is alive. */
export const LiveCoupleStatus: React.FC<Props> = ({ variant = 'full', style }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { me, partner, connection, partnerLive } = useCouple();
  const { mood, title, detail } = useLiveDescription();
  const [threadWidth, setThreadWidth] = useState(0);
  const myConnection = connection === 'connected' ? 'online' : connection === 'idle' ? 'offline' : 'reconnecting';
  const busy = Boolean(partnerLive?.isTyping || partnerLive?.activity);

  if (variant === 'strip') {
    const dot =
      mood === 'together' || mood === 'online' ? theme.colors.success : mood === 'reconnecting' ? theme.colors.warning : theme.colors.textSecondary;
    return (
      <View style={[styles.strip, style]} accessibilityLiveRegion="polite">
        <View style={styles.pair}>
          <Avatar name={me.name} uri={me.avatarUrl} size={30} tone="violet" connection={myConnection} />
          <View style={styles.overlap}>
            <Avatar name={partner.name} uri={partner.avatarUrl} size={30} connection={partner.connection} pulsing={busy} />
          </View>
        </View>
        <View style={styles.flex}>
          <Text style={styles.stripTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.stripDetail} numberOfLines={1}>
            {detail}
          </Text>
        </View>
        <View style={[styles.dot, { backgroundColor: dot }]} />
      </View>
    );
  }

  return (
    <View style={style} accessibilityLiveRegion="polite">
      <View style={styles.row}>
        <Avatar name={me.name} uri={me.avatarUrl} size={62} tone="violet" connection={myConnection} />
        <View style={styles.flex} onLayout={(event) => setThreadWidth(event.nativeEvent.layout.width)}>
          {threadWidth > 0 && <HeartThread width={threadWidth} state={THREAD[mood]} />}
        </View>
        <Avatar name={partner.name} uri={partner.avatarUrl} size={62} connection={partner.connection} pulsing={busy} />
      </View>
      <Animated.View key={title + detail} entering={FadeIn.duration(260)} style={styles.words}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.detail} numberOfLines={2}>
          {detail}
        </Text>
      </Animated.View>
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  words: { alignItems: 'center', marginTop: 12, gap: 2 },
  title: { ...Typography.h2, textAlign: 'center', color: theme.colors.text },
  detail: { ...Typography.label, fontWeight: '500', textAlign: 'center', color: theme.colors.textSecondary },
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
    paddingLeft: 10,
    paddingRight: 16,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: theme.colors.glassEdge,
    backgroundColor: theme.colors.glass,
  },
  pair: { flexDirection: 'row' },
  overlap: { marginLeft: -9 },
  stripTitle: { ...Typography.label, color: theme.colors.text },
  stripDetail: { ...Typography.caption, color: theme.colors.textSecondary },
  dot: { width: 8, height: 8, borderRadius: 4 },
}));
