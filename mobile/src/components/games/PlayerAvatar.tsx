import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface Props {
  name: string;
  isOnline?: boolean;
  size?: number;
}

export const PlayerAvatar: React.FC<Props> = ({ name, isOnline = true, size = 44 }) => {
  const initial = (name || 'P').charAt(0).toUpperCase();
  return (
    <View style={{ width: size, height: size }}>
      <LinearGradient
        colors={['#E879A9', '#9333EA']}
        style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <Text style={[styles.initial, { fontSize: size * 0.42 }]}>{initial}</Text>
      </LinearGradient>
      <View style={[styles.dot, { backgroundColor: isOnline ? '#22C55E' : '#9CA3AF' }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#FFFFFF', fontWeight: '800' },
  dot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
});
