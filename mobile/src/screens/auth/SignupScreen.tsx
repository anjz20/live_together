import { AtSign, Lock, Mail, User } from 'lucide-react-native';
import React, { useState } from 'react';
import { View } from 'react-native';
import { AuthFrame } from '../../components/ui/AuthFrame';
import { CustomInput } from '../../components/ui/CustomInput';
import { GradientButton } from '../../components/ui/GradientButton';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { useAppDispatch } from '../../hooks/useAppStore';
import { errorMessage } from '../../services/api';
import { haptic } from '../../services/haptics';
import { signIn } from '../../services/session';
import { useTheme } from '../../theme/ThemeProvider';

type Field = 'displayName' | 'username' | 'email' | 'password';

/** The same limits the server enforces, said kindly and next to the field. */
const RULES: Record<Field, { valid: (value: string) => boolean; message: string }> = {
  displayName: { valid: (v) => v.length >= 2, message: 'Use at least 2 letters.' },
  username: { valid: (v) => /^[a-zA-Z0-9_]{3,30}$/.test(v), message: 'At least 3 letters, numbers or _.' },
  email: { valid: (v) => /^\S+@\S+\.\S+$/.test(v), message: "That doesn't look like an email address." },
  password: { valid: (v) => v.length >= 8, message: 'Use at least 8 characters.' },
};

export const SignupScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<Record<Field, string>>({ displayName: '', username: '', email: '', password: '' });
  const [errors, setErrors] = useState<Partial<Record<Field | 'server', string>>>({});
  const [loading, setLoading] = useState(false);
  const ink = theme.colors.textSecondary;

  const bind = (field: Field) => ({
    value: form[field],
    error: errors[field],
    onChangeText: (value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: undefined, server: undefined }));
    },
  });

  const submit = async () => {
    const values = { ...form, displayName: form.displayName.trim(), username: form.username.trim(), email: form.email.trim() };
    const problems = Object.fromEntries(
      (Object.keys(RULES) as Field[]).filter((field) => !RULES[field].valid(values[field])).map((field) => [field, RULES[field].message]),
    );
    setErrors(problems);
    if (Object.keys(problems).length > 0) return haptic('warning');
    setLoading(true);
    try {
      await signIn(dispatch, '/auth/signup', values);
    } catch (err) {
      haptic('warning');
      setErrors({ password: errorMessage(err, 'Could not create your account. Try again.') });
      setLoading(false);
    }
  };

  return (
    <AuthFrame title="Begin together" subtitle="Your side of a space made for two">
      <SegmentedControl
        options={['in', 'up'] as const}
        value="up"
        labels={{ in: 'Sign in', up: 'Sign up' }}
        onChange={() => navigation.goBack()}
      />
      <View style={{ gap: 14 }}>
        <CustomInput label="Your name" placeholder="What does your love call you?" {...bind('displayName')} leftIcon={<User size={18} color={ink} />} />
        <CustomInput label="Username" placeholder="letters, numbers or _" autoCapitalize="none" {...bind('username')} leftIcon={<AtSign size={18} color={ink} />} />
        <CustomInput label="Email address" placeholder="you@example.com" autoCapitalize="none" autoComplete="email" keyboardType="email-address" {...bind('email')} leftIcon={<Mail size={18} color={ink} />} />
        <CustomInput label="Password" placeholder="At least 8 characters" isPassword autoComplete="new-password" onSubmitEditing={submit} {...bind('password')} leftIcon={<Lock size={18} color={ink} />} />
        <GradientButton title="Create account" onPress={submit} loading={loading} />
      </View>
    </AuthFrame>
  );
};
