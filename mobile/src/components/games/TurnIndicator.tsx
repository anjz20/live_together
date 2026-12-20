import { Sparkles } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Radii } from '../../theme/tokens';

interface Props {
  label: string;
}

export const TurnIndicator: React.FC<Props> = ({ label }) => (
  <View style={styles.pill}>
    <Sparkles size={14} color="#9333EA" />
    <Text style={styles.text}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radii.pill,
  },
  text: { color: '#9333EA', fontWeight: '700', fontSize: 13 },
});
