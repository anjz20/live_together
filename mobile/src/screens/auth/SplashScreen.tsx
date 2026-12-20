import LinearGradient from 'react-native-linear-gradient';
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
    <LinearGradient colors={['#FDF4F9', '#F9EFFB', '#EFE2FF']} style={styles.container}>
      <View style={styles.center}>
        <Animated.View style={animStyle}>
          <TogetherLogo size={96} />
        </Animated.View>
        <Text style={[styles.title, { color: theme.colors.text }]}>Together</Text>
        <Text style={[styles.tagline, { color: theme.colors.textSecondary }]}>
          Two hearts. One little universe.
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.dots}>
          <View style={[styles.dot, { backgroundColor: '#7B3FE4' }]} />
          <View style={[styles.dot, { backgroundColor: '#EC6B9E' }]} />
          <View style={[styles.dot, { backgroundColor: '#B89AF7' }]} />
        </View>
        <Text style={[styles.syncText, { color: theme.colors.textSecondary }]}>
          Syncing your private space
        </Text>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { ...Typography.h1, fontSize: 34, marginTop: 18 },
  tagline: { ...Typography.body, marginTop: 6 },
  footer: { alignItems: 'center', paddingBottom: 28 },
  dots: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  syncText: { ...Typography.caption, fontSize: 12 },
});
