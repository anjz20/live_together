import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useLayout } from '../../hooks/useLayout';
import { onToast, ToastMessage } from '../../services/toast';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows } from '../../theme/tokens';
import { HeartShape } from './Hearts';

const VISIBLE_MS = 2600;

/** Short messages that need no answer. Mounted once, above everything. */
export const ToastHost: React.FC = () => {
  const { theme } = useTheme();
  const { insets } = useLayout();
  const [current, setCurrent] = useState<ToastMessage | null>(null);

  useEffect(() => onToast(setCurrent), []);
  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => setCurrent(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [current]);

  if (!current) return null;
  const color = current.tone === 'error' ? theme.colors.danger : current.tone === 'love' ? theme.colors.primary : theme.colors.secondary;
  return (
    <Animated.View
      key={current.id}
      entering={FadeInUp.duration(220)}
      exiting={FadeOutUp.duration(180)}
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[styles.toast, Shadows.soft, { top: insets.top + 10, backgroundColor: theme.colors.card }]}
    >
      <HeartShape size={15} color={color} />
      <Text style={[styles.text, { color: theme.colors.text }]}>{current.text}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: '88%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: Radii.pill,
  },
  text: { fontSize: 14, fontWeight: '600', flexShrink: 1 },
});
