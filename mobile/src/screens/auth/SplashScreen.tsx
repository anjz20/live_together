import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { TogetherLogo } from '../../components/ui/TogetherLogo';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';

export const SplashScreen: React.FC = () => {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.12, { duration: 800 }), withTiming(1, { duration: 800 })),
      -1,
      true,
    );
  }, [scale]);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Animated.View style={animStyle}>
        <TogetherLogo size={96} />
      </Animated.View>
      <Text style={[styles.title, { color: theme.colors.text }]}>Together</Text>
      <Text style={[styles.tagline, { color: theme.colors.textSecondary }]}>
        Two hearts. One little universe.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { ...Typography.h1, fontSize: 34, marginTop: 18 },
  tagline: { ...Typography.body, marginTop: 6 },
});
