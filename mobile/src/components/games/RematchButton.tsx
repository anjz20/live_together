import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Radii } from '../../theme/tokens';

interface Props {
  onPress: () => void;
  label?: string;
}

export const RematchButton: React.FC<Props> = ({ onPress, label = 'Play Rematch' }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
    <LinearGradient colors={['#9333EA', '#E879A9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
      <RotateCcw size={16} color="#FFFFFF" />
      <Text style={styles.text}>{label}</Text>
    </LinearGradient>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: Radii.pill,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  text: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
