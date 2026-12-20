import AsyncStorage from '@react-native-async-storage/async-storage';
import { Chrome, Heart, Lock, Mail } from 'lucide-react-native';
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
    const cleanEmail = email.trim() || 'maya.lin@together.app';
    const nameFromEmail = cleanEmail.split('@')[0] || 'Maya';
    dispatch(
      setAuthUser({
        id: 'demo',
        email: cleanEmail,
        username: nameFromEmail,
        displayName: nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1),
        inviteCode: 'TGR-8492',
        coupleId: 'demo-couple',
      }),
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={styles.heartBadge}>
              <Heart size={24} color="#7B3FE4" />
            </View>
            <Text style={[styles.title, { color: theme.colors.text }]}>Welcome back</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Step back into your little universe
            </Text>
          </View>

          <View style={styles.segmented}>
            <View style={[styles.segmentBtn, styles.segmentActive]}>
              <Text style={[styles.segmentText, { color: theme.colors.text }]}>Sign in</Text>
            </View>
            <TouchableOpacity style={styles.segmentBtn} onPress={() => navigation.navigate('Signup')}>
              <Text style={[styles.segmentText, { color: theme.colors.textSecondary }]}>Sign up</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            <CustomInput
              label="Email address"
              placeholder="maya.lin@together.app"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              leftIcon={<Mail size={18} color={theme.colors.textSecondary} />}
            />

            <View>
              <View style={styles.passwordHeader}>
                <Text style={[styles.passwordLabel, { color: theme.colors.text }]}>Password</Text>
                <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                  <Text style={styles.forgotText}>Forgot password?</Text>
                </TouchableOpacity>
              </View>
              <CustomInput
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                isPassword
                leftIcon={<Lock size={18} color={theme.colors.textSecondary} />}
              />
            </View>

            <GradientButton title="Sign in" onPress={handleLogin} loading={loading} />

            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
              <Text style={[styles.dividerText, { color: theme.colors.textSecondary }]}>or</Text>
              <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
            </View>

            <TouchableOpacity
              onPress={() => Alert.alert('Google Sign-In', 'Configure GOOGLE_CLIENT_ID in backend/.env to enable Google Sign-In.')}
              style={[styles.googleBtn, { backgroundColor: '#FFFFFF', borderColor: theme.colors.border }]}
            >
              <Chrome size={18} color="#7B3FE4" />
              <Text style={[styles.googleText, { color: theme.colors.text }]}>Continue with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                dispatch(
                  setAuthUser({
                    id: 'demo',
                    email: 'maya.lin@together.app',
                    username: 'maya',
                    displayName: 'Maya',
                    inviteCode: 'TGR-8492',
                    coupleId: 'demo-couple',
                  }),
                )
              }
              style={styles.skipLoginBtn}
            >
              <Text style={styles.skipLoginText}>Skip login (Preview app) →</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.footerNote, { color: theme.colors.textSecondary }]}>
            Private & encrypted for two
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flexGrow: 1, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.xl, justifyContent: 'space-between' },
  header: { alignItems: 'center', marginTop: Spacing.sm },
  heartBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F0E6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...Typography.h1, fontSize: 26, marginTop: Spacing.md },
  subtitle: { ...Typography.body, marginTop: 4 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: '#F3ECFA',
    borderRadius: Radii.pill,
    padding: 4,
    marginVertical: Spacing.lg,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radii.pill,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#38263D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  segmentText: { ...Typography.body, fontWeight: '600', fontSize: 14 },
  form: { gap: Spacing.md },
  passwordHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  passwordLabel: { ...Typography.caption, fontWeight: '600', fontSize: 13 },
  forgotText: { color: '#7B3FE4', fontWeight: '600', fontSize: 13 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { ...Typography.caption, fontSize: 13 },
  googleBtn: {
    flexDirection: 'row',
    gap: 10,
    borderWidth: 1,
    borderRadius: Radii.pill,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleText: { ...Typography.h3, fontSize: 15 },
  skipLoginBtn: { alignItems: 'center', paddingVertical: 8 },
  skipLoginText: { color: '#7B3FE4', fontWeight: '600', fontSize: 13 },
  footerNote: { ...Typography.caption, textAlign: 'center', marginTop: Spacing.xl },
});
