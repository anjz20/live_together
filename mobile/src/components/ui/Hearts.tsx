import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeProvider';

export const HEART_PATH =
  'M12 21s-8.5-5.3-8.5-11.6C3.5 6.3 5.9 4 8.7 4c1.5 0 2.7.7 3.3 1.7C12.6 4.7 13.8 4 15.3 4c2.8 0 5.2 2.3 5.2 5.4C20.5 15.7 12 21 12 21z';

export const HeartShape: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d={HEART_PATH} fill={color} />
  </Svg>
);

/** A single beating heart, used wherever the couple is connected. */
export const BeatingHeart: React.FC<{ size?: number; color: string; beating?: boolean }> = ({ size = 18, color, beating = true }) => {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (beating) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.22, { duration: 150 }),
          withTiming(1, { duration: 170 }),
          withTiming(1.14, { duration: 140 }),
          withTiming(1, { duration: 200 }),
          withDelay(720, withTiming(1, { duration: 1 })),
        ),
        -1,
      );
    } else {
      cancelAnimation(scale);
      scale.value = withTiming(1);
    }
    return () => cancelAnimation(scale);
  }, [beating, scale]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <HeartShape size={size} color={color} />
    </Animated.View>
  );
};

interface Particle {
  left: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  color: string;
}

const Riser: React.FC<{ particle: Particle; travel: number; loop: boolean }> = ({ particle, travel, loop }) => {
  const progress = useSharedValue(0);
  useEffect(() => {
    const rise = withTiming(1, { duration: particle.duration, easing: Easing.out(Easing.quad) });
    progress.value = withDelay(particle.delay, loop ? withRepeat(rise, -1, false) : rise);
    return () => cancelAnimation(progress);
  }, [loop, particle, progress]);

  const animated = useAnimatedStyle(() => ({
    opacity: progress.value === 0 ? 0 : (1 - progress.value) * 0.9,
    transform: [
      { translateY: -travel * progress.value },
      { translateX: particle.drift * Math.sin(progress.value * Math.PI * 2) },
      { scale: 0.6 + progress.value * 0.5 },
      { rotate: `${particle.drift * progress.value}deg` },
    ],
  }));
  return (
    <Animated.View style={[styles.particle, { left: `${particle.left}%` }, animated]}>
      <HeartShape size={particle.size} color={particle.color} />
    </Animated.View>
  );
};

/** Hearts rising from the bottom of the parent. `loop` keeps a few drifting; otherwise it is one burst. */
export const RisingHearts: React.FC<{ count?: number; travel?: number; loop?: boolean }> = ({ count = 16, travel = 320, loop = false }) => {
  const { theme } = useTheme();
  const particles = useMemo<Particle[]>(() => {
    const colors = [theme.colors.primary, theme.colors.secondary, theme.colors.blush];
    return Array.from({ length: count }, (_, i) => ({
      left: 4 + Math.random() * 90,
      size: 12 + Math.random() * 16,
      delay: loop ? i * 900 : Math.random() * 700,
      duration: (loop ? 5200 : 1900) + Math.random() * 1200,
      drift: (Math.random() - 0.5) * 36,
      color: colors[i % colors.length],
    }));
  }, [count, loop, theme]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {particles.map((particle, index) => (
        <Riser key={index} particle={particle} travel={travel} loop={loop} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({ particle: { position: 'absolute', bottom: -6 } });
