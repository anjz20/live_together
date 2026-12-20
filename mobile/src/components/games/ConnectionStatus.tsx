import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Radii } from '../../theme/tokens';

interface Props {
  connected: boolean;
}

export const ConnectionStatus: React.FC<Props> = ({ connected }) => (
  <View style={[styles.pill, { backgroundColor: connected ? '#ECFDF5' : '#F3E8FF' }]}>
    <View style={[styles.dot, { backgroundColor: connected ? '#22C55E' : '#C084FC' }]} />
    <Text style={[styles.text, { color: connected ? '#15803D' : '#9333EA' }]} numberOfLines={1}>
      {connected ? 'Live' : 'Syncing'}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radii.pill },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  text: { fontSize: 11, fontWeight: '700' },
});
