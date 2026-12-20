import { Heart } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

interface Props {
  message?: string;
}

export const WaitingAnimation: React.FC<Props> = ({ message = 'Waiting for partner...' }) => {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.18, { duration: 700 }), withTiming(1, { duration: 700 })),
      -1,
      true,
    );
  }, [scale]);

  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.badge, anim]}>
        <Heart size={22} color="#E879A9" fill="#E879A9" />
      </Animated.View>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', padding: 16, gap: 10 },
  badge: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FBCFE8', alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 13, fontWeight: '600', color: '#7A6C82' },
});
