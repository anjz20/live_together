import AsyncStorage from '@react-native-async-storage/async-storage';
import { ArrowLeft, Bell, CalendarHeart, ChevronRight, Moon, ShieldCheck, Sparkles } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { PartnerAvatar } from '../../components/ui/PartnerAvatar';
import { RootState } from '../../store';
import { clearAuth } from '../../store/authSlice';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

export const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, mode, setMode } = useTheme();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const partner = useSelector((s: RootState) => s.couple.partner);
  const [notifications, setNotifications] = useState(true);

  const handleLogout = async () => {
    await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
    dispatch(clearAuth());
  };

  const myName = user?.displayName || 'Maya';
  const partnerName = partner?.displayName || 'Liam';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={[styles.iconBtn, Shadows.card]} onPress={() => navigation.goBack()}>
            <ArrowLeft size={18} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Profile & Settings</Text>
          <TouchableOpacity
            style={styles.editPill}
            onPress={() => Alert.alert('Edit Profile', 'Profile editor coming soon!')}
          >
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Couple Card */}
        <View style={[styles.coupleCard, Shadows.card]}>
          <View style={styles.avatars}>
            <PartnerAvatar name={myName} size={52} />
            <View style={styles.avatarOverlap}>
              <PartnerAvatar name={partnerName} size={52} />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.coupleNames, { color: theme.colors.text }]}>
              {myName} & {partnerName}
            </Text>
            <Text style={[styles.coupleSince, { color: theme.colors.textSecondary }]}>
              Together since Apr 18, 2026
            </Text>
          </View>
        </View>

        {/* Relationship */}
        <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>Relationship</Text>
        <View style={[styles.groupCard, Shadows.card]}>
          <View style={[styles.row, styles.rowBorder, { borderBottomColor: theme.colors.border }]}>
            <CalendarHeart size={19} color="#7B3FE4" />
            <Text style={[styles.rowText, { color: theme.colors.text }]}>Relationship start date</Text>
            <Text style={[styles.rowValue, { color: theme.colors.textSecondary }]}>Apr 18, 2026</Text>
          </View>
          <TouchableOpacity
            style={styles.row}
            onPress={() => Alert.alert('Anniversary reminders', 'Reminders are enabled for your anniversary.')}
          >
            <Sparkles size={19} color="#E65D8E" />
            <Text style={[styles.rowText, { color: theme.colors.text }]}>Anniversary reminders</Text>
            <ChevronRight size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Preferences */}
        <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>Preferences</Text>
        <View style={[styles.groupCard, Shadows.card]}>
          <View style={[styles.row, styles.rowBorder, { borderBottomColor: theme.colors.border }]}>
            <Bell size={19} color="#7B3FE4" />
            <Text style={[styles.rowText, { color: theme.colors.text }]}>Notifications</Text>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#E2D8EB', true: '#7B3FE4' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <TouchableOpacity
            style={[styles.row, styles.rowBorder, { borderBottomColor: theme.colors.border }]}
            onPress={() => setMode(mode === 'dark' ? 'light' : 'dark')}
          >
            <Moon size={19} color="#7B3FE4" />
            <Text style={[styles.rowText, { color: theme.colors.text }]}>Theme</Text>
            <Text style={[styles.rowValue, { color: theme.colors.textSecondary }]}>
              {mode === 'dark' ? 'Cozy Dark' : 'Soft Light'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.row}
            onPress={() => Alert.alert('Privacy & App Lock', 'Biometric & PIN lock settings')}
          >
            <ShieldCheck size={19} color="#7B3FE4" />
            <Text style={[styles.rowText, { color: theme.colors.text }]}>Privacy & App Lock</Text>
            <ChevronRight size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Log out */}
        <TouchableOpacity style={[styles.logoutBtn, Shadows.card]} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  editPill: { backgroundColor: '#F2EAFF', paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radii.pill },
  editText: { color: '#7B3FE4', fontWeight: '700', fontSize: 13 },
  coupleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.xl,
    padding: Spacing.md,
    gap: 14,
  },
  avatars: { flexDirection: 'row', alignItems: 'center' },
  avatarOverlap: { marginLeft: -16 },
  coupleNames: { ...Typography.h3, fontSize: 17, fontWeight: '700' },
  coupleSince: { ...Typography.caption, fontSize: 12, marginTop: 2 },
  sectionLabel: { ...Typography.caption, fontSize: 12, fontWeight: '600', marginLeft: 4, marginTop: 4 },
  groupCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, gap: 12 },
  rowBorder: { borderBottomWidth: 1 },
  rowText: { flex: 1, fontSize: 14, fontWeight: '600' },
  rowValue: { fontSize: 13 },
  logoutBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.pill,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  logoutText: { color: '#D6335C', fontWeight: '700', fontSize: 15 },
});
