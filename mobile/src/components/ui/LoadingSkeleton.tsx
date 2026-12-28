import React, { useEffect } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii } from '../../theme/tokens';
import { Card } from './Card';

interface Props {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

export const LoadingSkeleton: React.FC<Props> = ({ width = '100%', height = 20, radius = Radii.sm, style }) => {
  const { theme } = useTheme();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 850 }), -1, true);
    return () => cancelAnimation(opacity);
  }, [opacity]);

  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      accessibilityLabel="Loading"
      style={[{ width, height, borderRadius: radius, backgroundColor: theme.colors.skeleton }, animated, style]}
    />
  );
};

/** Mirrors the list cards it stands in for, so nothing jumps when the content arrives. */
export const SkeletonList: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <View style={{ gap: 12 }}>
    {Array.from({ length: rows }, (_, i) => (
      <Card key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <LoadingSkeleton width={44} height={44} radius={22} />
        <View style={{ flex: 1, gap: 8 }}>
          <LoadingSkeleton width="70%" height={14} />
          <LoadingSkeleton width="42%" height={11} />
        </View>
      </Card>
    ))}
  </View>
);
