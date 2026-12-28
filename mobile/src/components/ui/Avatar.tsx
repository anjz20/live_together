import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';
import { mediaUri } from '../../services/api';
import { useTheme } from '../../theme/ThemeProvider';
import { PartnerConnection } from '../../types/realtime';

interface Props {
  name?: string;
  uri?: string | null;
  size?: number;
  /** Omit for your own avatar, or wherever presence is not being shown. */
  connection?: PartnerConnection;
  /** Soft pulse while something is happening, such as typing or taking a turn. */
  pulsing?: boolean;
  tone?: 'rose' | 'violet';
}

export const Avatar: React.FC<Props> = ({ name, uri, size = 44, connection, pulsing = false, tone = 'rose' }) => {
  const { theme } = useTheme();
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (pulsing) pulse.value = withRepeat(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }), -1, false);
    else {
      cancelAnimation(pulse);
      pulse.value = 0;
    }
    return () => cancelAnimation(pulse);
  }, [pulse, pulsing]);

  const halo = useAnimatedStyle(() => ({
    opacity: pulsing ? 0.5 * (1 - pulse.value) : 0,
    transform: [{ scale: 1 + pulse.value * 0.42 }],
  }));

  const round = { width: size, height: size, borderRadius: size / 2 };
  const source = mediaUri(uri);
  const dot = Math.max(10, Math.round(size * 0.26));
  const dotColor =
    connection === 'online' ? theme.colors.success : connection === 'reconnecting' ? theme.colors.warning : '#B7A8BD';

  return (
    <View style={{ width: size, height: size }} accessibilityLabel={connection ? `${name}, ${connection}` : name}>
      <Animated.View style={[StyleSheet.absoluteFill, round, { backgroundColor: tone === 'rose' ? theme.colors.primary : theme.colors.secondary }, halo]} />
      <LinearGradient
        colors={tone === 'rose' ? ['#F6A5C6', '#D9568F'] : ['#C9A2FF', '#7F3BDB']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.center, round, { opacity: connection === 'offline' ? 0.72 : 1 }]}
      >
        {source ? (
          <Image source={{ uri: source }} style={round} />
        ) : (
          <Text style={[styles.initial, { fontSize: size * 0.42 }]}>{(name || '♥').trim().charAt(0).toUpperCase()}</Text>
        )}
      </LinearGradient>
      {connection && (
        <View
          style={[
            styles.dot,
            { width: dot, height: dot, borderRadius: dot / 2, backgroundColor: dotColor, borderColor: theme.colors.card },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  initial: { color: '#FFFFFF', fontWeight: '800' },
  dot: { position: 'absolute', right: -1, bottom: -1, borderWidth: 2 },
});
