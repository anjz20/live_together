import React from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BeatingHeart, RisingHearts } from '../../components/ui/Hearts';
import { useLayout } from '../../hooks/useLayout';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';

export const SplashScreen: React.FC = () => {
  const { theme } = useTheme();
  const { height, insets } = useLayout();
  return (
    <LinearGradient colors={theme.gradients.hero} style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <RisingHearts loop count={6} travel={height * 0.8} />
      <View style={styles.center}>
        <BeatingHeart size={104} color={theme.colors.primary} />
        <Animated.View entering={FadeInDown.duration(500)} style={styles.words}>
          <Text style={[Typography.display, { color: theme.colors.text }]}>Together</Text>
          <Text style={[Typography.body, { color: theme.colors.textSecondary }]}>Two hearts. One little universe.</Text>
        </Animated.View>
      </View>
      <Text style={[Typography.caption, { color: theme.colors.textSecondary, paddingBottom: insets.bottom + 28 }]}>
        Opening your private space
      </Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  words: { alignItems: 'center', gap: 4 },
});
