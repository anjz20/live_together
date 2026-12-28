import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { haptic } from '../../services/haptics';
import { createStyles } from '../../theme/createStyles';
import { Radii, Typography } from '../../theme/tokens';

interface Props<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  labels?: Partial<Record<T, string>>;
}

export function SegmentedControl<T extends string>({ options, value, onChange, labels }: Props<T>) {
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const slot = width / options.length;
  const offset = useSharedValue(0);
  const index = options.indexOf(value);

  useEffect(() => {
    offset.value = withSpring(index * slot, { damping: 18, stiffness: 220 });
  }, [index, offset, slot]);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  return (
    <View style={styles.track}>
      <View style={styles.inner} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {slot > 0 && <Animated.View style={[styles.thumb, { width: slot }, thumb]} />}
        {options.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="tab"
            accessibilityState={{ selected: option === value }}
            style={styles.option}
            onPress={() => {
              if (option === value) return;
              haptic('select');
              onChange(option);
            }}
          >
            <Text style={[styles.label, option === value && styles.active]} numberOfLines={1}>
              {labels?.[option] ?? option}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const useStyles = createStyles((theme) => ({
  track: { backgroundColor: theme.colors.violetTint, borderRadius: Radii.pill, padding: 4 },
  inner: { flexDirection: 'row' },
  thumb: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: Radii.pill, backgroundColor: theme.isDark ? '#6A4585' : theme.colors.card },
  option: { flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  label: { ...Typography.label, color: theme.colors.textSecondary },
  active: { color: theme.colors.text },
}));
