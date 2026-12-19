import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { CustomInput } from '../../components/ui/CustomInput';
import { GradientButton } from '../../components/ui/GradientButton';
import { TogetherLogo } from '../../components/ui/TogetherLogo';
import { api } from '../../services/api';
import { setAuthUser } from '../../store/authSlice';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Spacing, Typography } from '../../theme/tokens';

export const LoginScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email: email.trim(), password });
      const { user, accessToken, refreshToken } = res.data.data;
      await AsyncStorage.setItem('accessToken', accessToken);
      await AsyncStorage.setItem('refreshToken', refreshToken);
      dispatch(setAuthUser(user));
    } catch (err: any) {
      Alert.alert('Login failed', err?.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <TogetherLogo size={68} />
            <Text style={[styles.title, { color: theme.colors.text }]}>Welcome Back</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Sign in to your shared universe
            </Text>
          </View>

          <View style={styles.form}>
            <CustomInput
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <CustomInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              isPassword
            />

            <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={styles.forgot}>
              <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>Forgot Password?</Text>
            </TouchableOpacity>

            <GradientButton title="Sign In" onPress={handleLogin} loading={loading} />

            <TouchableOpacity
              onPress={() => Alert.alert('Google Sign-In', 'Configure GOOGLE_CLIENT_ID in backend/.env to enable Google Sign-In.')}
              style={[styles.googleBtn, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
            >
              <Text style={[styles.googleText, { color: theme.colors.text }]}>Continue with Google</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={{ color: theme.colors.textSecondary }}>New to Together? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flexGrow: 1, padding: Spacing.lg, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  title: { ...Typography.h1, marginTop: Spacing.md },
  subtitle: { ...Typography.body, marginTop: 4 },
  form: { gap: Spacing.md },
  forgot: { alignSelf: 'flex-end' },
  googleBtn: {
    borderWidth: 1,
    borderRadius: Radii.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  googleText: { ...Typography.h3, fontSize: 15 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xl },
});
