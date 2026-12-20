import { Eye, EyeOff } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Spacing, Typography } from '../../theme/tokens';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  isPassword?: boolean;
  leftIcon?: React.ReactNode;
}

export const CustomInput: React.FC<Props> = ({ label, error, isPassword, leftIcon, style, ...rest }) => {
  const { theme } = useTheme();
  const [hidden, setHidden] = useState(Boolean(isPassword));

  return (
    <View style={styles.wrapper}>
      {label && <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{label}</Text>}
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: theme.colors.card,
            borderColor: error ? theme.colors.danger : theme.colors.border,
          },
        ]}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          placeholderTextColor={theme.colors.textSecondary}
          secureTextEntry={hidden}
          style={[styles.input, { color: theme.colors.text }, style]}
          {...rest}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setHidden(!hidden)} style={styles.eye}>
            {hidden ? (
              <EyeOff color={theme.colors.textSecondary} size={18} />
            ) : (
              <Eye color={theme.colors.textSecondary} size={18} />
            )}
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={[styles.error, { color: theme.colors.danger }]}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { ...Typography.caption, marginLeft: 4 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 15 },
  leftIcon: { marginRight: 10 },
  eye: { padding: 6 },
  error: { ...Typography.caption, marginLeft: 4 },
});
