import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedProps, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeProvider';
import { BeatingHeart, HeartShape } from '../ui/Hearts';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface Props {
  width: number;
  height?: number;
  /** tied: both here. loose: one of you is away. searching: a connection is coming back. */
  state: 'tied' | 'loose' | 'searching';
}

/**
 * The thread between the two of you. It is whole while you are both here, slack and broken
 * when one of you is away, and runs along itself while a connection is being found.
 */
export const HeartThread: React.FC<Props> = ({ width, height = 44, state }) => {
  const { theme } = useTheme();
  const offset = useSharedValue(0);

  useEffect(() => {
    if (state === 'searching') {
      offset.value = 0;
      offset.value = withRepeat(withTiming(-22, { duration: 900, easing: Easing.linear }), -1, false);
    } else {
      cancelAnimation(offset);
      offset.value = 0;
    }
    return () => cancelAnimation(offset);
  }, [offset, state]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));

  const middle = height / 2;
  const slack = state === 'tied' ? height * 0.16 : height * 0.42;
  const half = width / 2;
  const heart = 20;
  const line = `M0 ${middle} Q ${half * 0.5} ${middle + slack} ${half - heart * 0.7} ${middle} M${half + heart * 0.7} ${middle} Q ${half * 1.5} ${middle - slack} ${width} ${middle}`;

  return (
    <View style={{ width, height }} pointerEvents="none">
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="thread" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={theme.colors.primary} />
            <Stop offset="1" stopColor={theme.colors.accent} />
          </LinearGradient>
        </Defs>
        <AnimatedPath
          animatedProps={animatedProps}
          d={line}
          fill="none"
          stroke={state === 'tied' ? 'url(#thread)' : theme.colors.textSecondary}
          strokeOpacity={state === 'tied' ? 1 : 0.5}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeDasharray={state === 'tied' ? undefined : [5, 6]}
        />
      </Svg>
      <View style={styles.heart}>
        {state === 'tied' ? (
          <BeatingHeart size={heart} color={theme.colors.primary} />
        ) : (
          <HeartShape size={heart} color={theme.isDark ? '#7A5F86' : '#D9C6DC'} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  heart: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
