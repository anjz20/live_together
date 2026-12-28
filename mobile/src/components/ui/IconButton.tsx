import React from 'react';
import { createStyles } from '../../theme/createStyles';
import { Shadows } from '../../theme/tokens';
import { PressableScale } from './PressableScale';

interface Props {
  label: string;
  onPress: () => void;
  children: React.ReactNode;
  tinted?: boolean;
  disabled?: boolean;
  size?: number;
}

export const IconButton: React.FC<Props> = ({ label, onPress, children, tinted, disabled, size = 42 }) => {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      scaleTo={0.9}
      style={[styles.button, { width: size, height: size, borderRadius: size / 2 }, tinted ? styles.tinted : styles.plain, disabled && styles.disabled]}
    >
      {children}
    </PressableScale>
  );
};

const useStyles = createStyles((theme) => ({
  button: { alignItems: 'center', justifyContent: 'center' },
  plain: { backgroundColor: theme.colors.card, ...Shadows.card },
  tinted: { backgroundColor: theme.colors.violetTint },
  disabled: { opacity: 0.4 },
}));
