import { Eye, EyeOff } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { PressableScale } from './PressableScale';

interface Props extends TextInputProps {
  label?: string;
  labelRight?: React.ReactNode;
  error?: string;
  isPassword?: boolean;
  leftIcon?: React.ReactNode;
}

export const CustomInput: React.FC<Props> = ({ label, labelRight, error, isPassword, leftIcon, style, multiline, onFocus, onBlur, ...rest }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const [hidden, setHidden] = useState(Boolean(isPassword));
  const [focused, setFocused] = useState(false);
  const Toggle = hidden ? EyeOff : Eye;

  return (
    <View style={styles.wrapper}>
      {label || labelRight ? (
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {labelRight}
        </View>
      ) : null}
      <View style={[styles.box, multiline && styles.multilineBox, focused && styles.focused, Boolean(error) && styles.invalid]}>
        {leftIcon}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={theme.colors.textSecondary}
          selectionColor={theme.colors.primary}
          secureTextEntry={hidden}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, multiline && styles.multiline, style]}
          {...rest}
        />
        {isPassword && (
          <PressableScale onPress={() => setHidden(!hidden)} accessibilityLabel={hidden ? 'Show password' : 'Hide password'} style={styles.eye}>
            <Toggle color={theme.colors.textSecondary} size={18} />
          </PressableScale>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  wrapper: { gap: 7 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  label: { ...Typography.label, color: theme.colors.text },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: Radii.md,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.card,
  },
  multilineBox: { alignItems: 'flex-start' },
  focused: { borderColor: theme.colors.secondary },
  invalid: { borderColor: theme.colors.danger },
  input: { flex: 1, fontSize: 15, color: theme.colors.text, paddingVertical: 12 },
  multiline: { minHeight: 96, lineHeight: 22 },
  eye: { padding: 4 },
  error: { ...Typography.caption, color: theme.colors.danger, marginLeft: 4 },
}));
