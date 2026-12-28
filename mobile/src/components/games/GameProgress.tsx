import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeProvider';

const Step: React.FC<{ filled: boolean }> = ({ filled }) => {
  const { theme } = useTheme();
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: withSpring(filled ? 1 : 0, { damping: 18 }) }] }));
  return (
    <View style={[styles.step, { backgroundColor: theme.colors.violetTint }]}>
      <Animated.View style={[styles.fill, { backgroundColor: theme.colors.primary }, style]} />
    </View>
  );
};

/** One mark per round, so you can see how much of the evening is left. */
export const GameProgress: React.FC<{ round: number; total: number }> = ({ round, total }) => (
  <View style={styles.row} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: round }}>
    {Array.from({ length: total }, (_, i) => (
      <Step key={i} filled={i < round} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4 },
  step: { flex: 1, height: 5, borderRadius: 3, overflow: 'hidden' },
  fill: { ...StyleSheet.absoluteFillObject, borderRadius: 3, transformOrigin: 'left' },
});
