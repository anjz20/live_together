import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { createStyles } from '../../theme/createStyles';
import { Radii, Typography } from '../../theme/tokens';
import { PartnerConnection } from '../../types/realtime';
import { PlayerAvatar } from './PlayerAvatar';

interface Props {
  name: string;
  uri?: string;
  tone: 'rose' | 'violet';
  connection?: PartnerConnection;
  /** It is this player's move. */
  isActive?: boolean;
  score?: number;
  badge?: string;
  align?: 'left' | 'right';
}

export const PlayerCard: React.FC<Props> = ({ name, uri, tone, connection, isActive = false, score, badge, align = 'left' }) => {
  const styles = useStyles();
  const pop = useSharedValue(1);
  useEffect(() => {
    if (score) pop.value = withSequence(withTiming(1.4, { duration: 130 }), withSpring(1));
  }, [pop, score]);
  const scoreStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <View
      accessible
      accessibilityLabel={`${name}${score !== undefined ? `, ${score} points` : ''}${isActive ? ', their move' : ''}`}
      style={[styles.card, align === 'right' && styles.right, isActive && styles[tone]]}
    >
      <PlayerAvatar name={name} uri={uri} size={38} tone={tone} connection={connection} active={isActive} />
      <View style={styles.words}>
        <Text style={[styles.name, align === 'right' && styles.textRight]} numberOfLines={1}>
          {name}
        </Text>
        {badge ? (
          <Text style={[styles.badge, align === 'right' && styles.textRight]} numberOfLines={1}>
            {badge}
          </Text>
        ) : null}
      </View>
      {score !== undefined && <Animated.Text style={[styles.score, scoreStyle]}>{score}</Animated.Text>}
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  card: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 7, borderRadius: Radii.pill, borderWidth: 1.5, borderColor: 'transparent' },
  right: { flexDirection: 'row-reverse' },
  rose: { backgroundColor: theme.colors.roseTint, borderColor: theme.colors.primary },
  violet: { backgroundColor: theme.colors.violetTint, borderColor: theme.colors.secondary },
  words: { flex: 1 },
  textRight: { textAlign: 'right' },
  name: { ...Typography.label, color: theme.colors.text },
  badge: { ...Typography.caption, fontSize: 11, lineHeight: 14, color: theme.colors.textSecondary },
  score: { ...Typography.h2, lineHeight: 26, color: theme.colors.text, paddingHorizontal: 4, fontVariant: ['tabular-nums'] },
}));
