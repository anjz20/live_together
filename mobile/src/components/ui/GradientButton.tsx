import React from 'react';
import { ActivityIndicator, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii } from '../../theme/tokens';
import { PressableScale } from './PressableScale';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** `primary` is the one main action. `soft` sits beside it. `ghost` is for stepping away. */
  variant?: 'primary' | 'soft' | 'ghost';
  size?: 'md' | 'sm';
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const GradientButton: React.FC<Props> = ({
  title, onPress, loading, disabled, variant = 'primary', size = 'md', icon, style,
}) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const inactive = Boolean(disabled || loading);
  const ink = variant === 'primary' ? theme.colors.white : variant === 'soft' ? theme.colors.violetInk : theme.colors.textSecondary;

  return (
    <PressableScale
      onPress={onPress}
      disabled={inactive}
      accessibilityLabel={title}
      style={[styles.base, size === 'sm' && styles.small, variant === 'soft' && styles.soft, inactive && styles.inactive, style]}
    >
      {variant === 'primary' && (
        <LinearGradient colors={theme.gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      )}
      {loading ? (
        <ActivityIndicator color={ink} />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text style={[styles.text, size === 'sm' && styles.smallText, { color: ink }]} numberOfLines={1}>
            {title}
          </Text>
        </View>
      )}
    </PressableScale>
  );
};

const useStyles = createStyles((theme) => ({
  base: {
    minHeight: 50,
    borderRadius: Radii.pill,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  small: { minHeight: 38, paddingHorizontal: 16 },
  soft: { backgroundColor: theme.colors.violetTint },
  inactive: { opacity: 0.55 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { fontSize: 16, fontWeight: '700' },
  smallText: { fontSize: 13 },
}));
