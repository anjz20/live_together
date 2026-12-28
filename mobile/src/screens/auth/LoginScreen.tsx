import { Lock, Mail } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { AuthFrame } from '../../components/ui/AuthFrame';
import { CustomInput } from '../../components/ui/CustomInput';
import { GradientButton } from '../../components/ui/GradientButton';
import { PressableScale } from '../../components/ui/PressableScale';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { useAppDispatch } from '../../hooks/useAppStore';
import { errorMessage } from '../../services/api';
import { haptic } from '../../services/haptics';
import { enterPreview, signIn } from '../../services/session';
import { toast } from '../../services/toast';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';

export const LoginScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter the email you signed up with.');
    if (!password) return setError('Enter your password.');
    setError('');
    setLoading(true);
    try {
      await signIn(dispatch, '/auth/login', { email: email.trim(), password });
    } catch (err) {
      haptic('warning');
      setError(errorMessage(err, 'Could not sign in. Try again.'));
      setLoading(false);
    }
  };

  return (
    <AuthFrame title="Welcome back" subtitle="Step back into your little universe">
      <SegmentedControl
        options={['in', 'up'] as const}
        value="in"
        labels={{ in: 'Sign in', up: 'Sign up' }}
        onChange={() => navigation.navigate('Signup')}
      />
      <View style={styles.form}>
        <CustomInput
          label="Email address"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          returnKeyType="next"
          leftIcon={<Mail size={18} color={theme.colors.textSecondary} />}
        />
        <CustomInput
          label="Password"
          labelRight={
            <PressableScale onPress={() => navigation.navigate('ForgotPassword')} accessibilityLabel="Forgot password">
              <Text style={styles.link}>Forgot password?</Text>
            </PressableScale>
          }
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          autoComplete="password"
          isPassword
          returnKeyType="go"
          onSubmitEditing={submit}
          error={error}
          leftIcon={<Lock size={18} color={theme.colors.textSecondary} />}
        />
        <GradientButton title="Sign in" onPress={submit} loading={loading} />
        <GradientButton title="Continue with Google" variant="soft" onPress={() => toast('Google sign-in isn’t set up yet. Use your email for now.')} />
        <GradientButton title="Skip login (preview the app)" variant="ghost" size="sm" onPress={() => enterPreview(dispatch)} />
      </View>
      <Text style={styles.footer}>A private space for two</Text>
    </AuthFrame>
  );
};

const useStyles = createStyles((theme) => ({
  form: { gap: 16 },
  link: { ...Typography.label, color: theme.colors.violetInk },
  footer: { ...Typography.caption, textAlign: 'center', color: theme.colors.textSecondary },
}));
