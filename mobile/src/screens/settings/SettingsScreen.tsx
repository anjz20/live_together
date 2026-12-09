import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../../services/api';
import { disconnectSocket } from '../../services/socket';
import { RootState } from '../../store';
import { clearAuth } from '../../store/authSlice';
import { clearCouple } from '../../store/coupleSlice';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Spacing, Typography } from '../../theme/tokens';

export const SettingsScreen: React.FC = () => {
  const { theme, mode, setMode } = useTheme();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    disconnectSocket();
    dispatch(clearCouple());
    dispatch(clearAuth());
  };

  const handleUnpair = () => {
    Alert.alert('Unpair Partner', 'Are you sure you want to end this couple space?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Unpair',
        style: 'destructive',
        onPress: async () => {
          await api.post('/couples/me/unpair', { confirm: true });
          dispatch(clearCouple());
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Profile & Settings</Text>

      <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.name, { color: theme.colors.text }]}>{user?.displayName}</Text>
        <Text style={{ color: theme.colors.textSecondary }}>@{user?.username} • {user?.email}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.section, { color: theme.colors.text }]}>Theme</Text>
        <View style={styles.row}>
          {(['light', 'dark', 'system'] as const).map((m) => (
            <TouchableOpacity
              key={m}
              onPress={() => setMode(m)}
              style={[
                styles.pill,
                { backgroundColor: mode === m ? theme.colors.primary : theme.colors.background },
              ]}
            >
              <Text style={{ color: mode === m ? '#fff' : theme.colors.text, textTransform: 'capitalize' }}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity onPress={handleUnpair} style={[styles.dangerBtn, { borderColor: theme.colors.danger }]}>
        <Text style={{ color: theme.colors.danger, fontWeight: '700' }}>Unpair Partner</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleLogout} style={[styles.dangerBtn, { backgroundColor: theme.colors.danger }]}>
        <Text style={{ color: '#fff', fontWeight: '700' }}>Log Out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.md, gap: Spacing.md },
  title: { ...Typography.h1 },
  card: { padding: Spacing.md, borderRadius: Radii.lg, borderWidth: 1, gap: 6 },
  name: { ...Typography.h3 },
  section: { ...Typography.h3, marginBottom: 4 },
  row: { flexDirection: 'row', gap: 10 },
  pill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radii.pill },
  dangerBtn: { padding: 15, borderRadius: Radii.pill, borderWidth: 1, alignItems: 'center' },
});
