import { KeyRound, Lock, Mail } from 'lucide-react-native';
import React, { useState } from 'react';
import { View } from 'react-native';
import { AuthFrame } from '../../components/ui/AuthFrame';
import { CustomInput } from '../../components/ui/CustomInput';
import { GradientButton } from '../../components/ui/GradientButton';
import { api, errorMessage } from '../../services/api';
import { toast } from '../../services/toast';
import { useTheme } from '../../theme/ThemeProvider';

export const ForgotPasswordScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const ink = theme.colors.textSecondary;

  const run = async (action: () => Promise<void>) => {
    setError('');
    setLoading(true);
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err, 'That did not work. Try again.'));
    } finally {
      setLoading(false);
    }
  };

  const sendCode = () => {
    if (!email.trim()) return setError('Enter your email first.');
    run(async () => {
      const res = await api.post('/auth/forgot-password', { email: email.trim() });
      // A development server returns the code instead of emailing it.
      if (res.data.data?.devResetCode) setCode(res.data.data.devResetCode);
      setStep('code');
    });
  };

  const resetPassword = () => {
    if (password.length < 8) return setError('Use at least 8 characters.');
    run(async () => {
      await api.post('/auth/reset-password', { token: code.trim(), newPassword: password });
      toast('Your password is changed. Sign in again.', 'love');
      navigation.goBack();
    });
  };

  return (
    <AuthFrame
      title="Reset password"
      subtitle={step === 'email' ? 'Enter your email to get a 6-digit code.' : 'If that account exists, its code has been sent.'}
    >
      <View style={{ gap: 14 }}>
        {step === 'email' ? (
          <CustomInput label="Email address" placeholder="you@example.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" error={error} leftIcon={<Mail size={18} color={ink} />} />
        ) : (
          <>
            <CustomInput label="Reset code" placeholder="6 digits" value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} leftIcon={<KeyRound size={18} color={ink} />} />
            <CustomInput label="New password" placeholder="At least 8 characters" value={password} onChangeText={setPassword} isPassword error={error} leftIcon={<Lock size={18} color={ink} />} />
          </>
        )}
        <GradientButton title={step === 'email' ? 'Send code' : 'Change password'} onPress={step === 'email' ? sendCode : resetPassword} loading={loading} />
        <GradientButton title="Back to sign in" variant="ghost" size="sm" onPress={() => navigation.goBack()} />
      </View>
    </AuthFrame>
  );
};
