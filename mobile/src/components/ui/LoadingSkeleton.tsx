import React, { useEffect } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii } from '../../theme/tokens';

export const LoadingSkeleton: React.FC<{ width?: number | string; height?: number; style?: ViewStyle }> = ({
  width = '100%',
  height = 20,
  style,
}) => {
  const { theme } = useTheme();
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(0.9, { duration: 750 }), withTiming(0.4, { duration: 750 })),
      -1,
      true,
    );
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        styles.box,
        { width: width as any, height, backgroundColor: theme.colors.border },
        animStyle,
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  box: { borderRadius: Radii.md },
});
