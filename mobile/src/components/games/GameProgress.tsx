import React from 'react';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface Props {
  progress: number; // 0 to 1
}

export const GameProgress: React.FC<Props> = ({ progress }) => {
  const pct = Math.max(0, Math.min(1, progress)) * 100;
  return (
    <View style={styles.track}>
      <LinearGradient
        colors={['#9333EA', '#E879A9']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.fill, { width: `${pct}%` }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  track: { width: '100%', height: 6, backgroundColor: '#F3E8FF', borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
});
