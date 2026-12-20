import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Radii } from '../../theme/tokens';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'soft';
}

export const GameButton: React.FC<Props> = ({ title, onPress, variant = 'primary' }) => {
  if (variant === 'soft') {
    return (
      <TouchableOpacity style={[styles.btn, styles.soft]} onPress={onPress}>
        <Text style={styles.softText}>{title}</Text>
      </TouchableOpacity>
    );
  }
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <LinearGradient colors={['#9333EA', '#E879A9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>
        <Text style={styles.primaryText}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: { borderRadius: Radii.pill, paddingVertical: 12, paddingHorizontal: 22, alignItems: 'center' },
  soft: { backgroundColor: '#FBCFE8' },
  primaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  softText: { color: '#38263D', fontWeight: '700', fontSize: 14 },
});
