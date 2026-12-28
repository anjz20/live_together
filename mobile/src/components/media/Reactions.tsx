import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { notify } from '../../services/socket';
import { PressableScale } from '../ui/PressableScale';

const REACTIONS = [
  { emoji: '❤️', label: 'love' },
  { emoji: '😂', label: 'laughing' },
  { emoji: '😮', label: 'surprised' },
  { emoji: '🥺', label: 'touched' },
  { emoji: '👏', label: 'applause' },
];
const MAX_IN_AIR = 14;

interface Flying {
  id: number;
  emoji: string;
  left: number;
}

const Flight: React.FC<{ item: Flying; height: number; onDone: () => void }> = ({ item, height, onDone }) => {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }, (finished) => {
      if (finished) runOnJS(onDone)();
    });
    // A reaction flies once, from the moment it lands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: progress.value < 0.65 ? 1 : (1 - progress.value) / 0.35,
    transform: [
      { translateY: -height * progress.value },
      { translateX: Math.sin(progress.value * 7 + item.id) * 9 },
      { scale: Math.min(1, 0.4 + progress.value * 4) },
    ],
  }));
  return <Animated.Text style={[styles.flying, { left: `${item.left}%` }, style]}>{item.emoji}</Animated.Text>;
};

/** Reactions from either of you, seen by both. They rise once the server has passed them on. */
export const FlyingReactions: React.FC<{ height: number }> = ({ height }) => {
  const [items, setItems] = useState<Flying[]>([]);
  useSocketEvent<{ emoji: string }>('watch:reaction', ({ emoji }) => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, emoji, left: 8 + Math.random() * 78 }].slice(-MAX_IN_AIR));
  });
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {items.map((item) => (
        <Flight key={item.id} item={item} height={height} onDone={() => setItems((prev) => prev.filter((other) => other.id !== item.id))} />
      ))}
    </View>
  );
};

export const ReactionBar: React.FC = () => (
  <View style={styles.bar}>
    {REACTIONS.map(({ emoji, label }) => (
      <PressableScale key={emoji} accessibilityLabel={`React with ${label}`} scaleTo={0.8} onPress={() => notify('watch:reaction', emoji)} style={styles.button}>
        <Text style={styles.emoji}>{emoji}</Text>
      </PressableScale>
    ))}
  </View>
);

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-between' },
  button: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)' },
  emoji: { fontSize: 22 },
  flying: { position: 'absolute', bottom: 60, fontSize: 30 },
});
