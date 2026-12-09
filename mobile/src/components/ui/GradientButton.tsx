import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { BrandColors, Radii, Typography } from '../../theme/tokens';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export const GradientButton: React.FC<Props> = ({ title, onPress, loading, disabled, style }) => (
  <TouchableOpacity
    activeOpacity={0.85}
    onPress={onPress}
    disabled={disabled || loading}
    style={[styles.wrapper, style, (disabled || loading) && styles.disabled]}
  >
    <LinearGradient
      colors={[BrandColors.primaryRose, BrandColors.deepPurple]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      {loading ? (
        <ActivityIndicator color={BrandColors.white} />
      ) : (
        <Text style={styles.text}>{title}</Text>
      )}
    </LinearGradient>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: Radii.pill,
    overflow: 'hidden',
    shadowColor: BrandColors.deepPurple,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  gradient: {
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    ...Typography.h3,
    color: BrandColors.white,
    fontSize: 16,
  },
  disabled: { opacity: 0.6 },
});
