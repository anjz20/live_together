import { Pause } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useCountdown } from '../../hooks/useCountdown';
import { useTheme } from '../../theme/ThemeProvider';
import { GameTimer } from '../../types/realtime';

const RADIUS = 21;
const LENGTH = 2 * Math.PI * RADIUS;

export const TimerRing: React.FC<{ timer: GameTimer | null | undefined }> = ({ timer }) => {
  const { theme } = useTheme();
  const clock = useCountdown(timer);
  if (!clock) return null;
  const urgent = clock.seconds <= 10 && !clock.paused;
  const color = urgent ? theme.colors.danger : theme.colors.accent;
  return (
    <View style={styles.wrap} accessibilityRole="timer" accessibilityLabel={clock.paused ? 'Clock paused' : `${clock.seconds} seconds left`}>
      <Svg width={50} height={50} style={StyleSheet.absoluteFill}>
        <Circle cx={25} cy={25} r={RADIUS} fill="none" stroke={theme.colors.violetTint} strokeWidth={4} />
        <Circle
          cx={25}
          cy={25}
          r={RADIUS}
          fill="none"
          stroke={clock.paused ? theme.colors.textSecondary : color}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - clock.ratio)}
          transform="rotate(-90 25 25)"
        />
      </Svg>
      {clock.paused ? <Pause size={16} color={theme.colors.textSecondary} /> : <Text style={[styles.text, { color: urgent ? color : theme.colors.text }]}>{clock.seconds}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
