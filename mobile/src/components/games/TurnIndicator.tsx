import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { BeatingHeart } from '../ui/Hearts';

/** One line that always says what happens next. */
export const TurnIndicator: React.FC<{ label: string; mine?: boolean }> = ({ label, mine = false }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite">
      <Animated.View key={label} entering={FadeInDown.duration(200)} style={styles.row}>
        {mine && <BeatingHeart size={15} color={theme.colors.primary} />}
        <Text style={[styles.text, { color: mine ? theme.colors.text : theme.colors.textSecondary }]} numberOfLines={2}>
          {label}
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { minHeight: 26, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  text: { ...Typography.h3, textAlign: 'center', flexShrink: 1 },
});
