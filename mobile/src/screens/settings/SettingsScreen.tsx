import { Camera } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Avatar } from '../../components/ui/Avatar';
import { CustomInput } from '../../components/ui/CustomInput';
import { DateField } from '../../components/ui/DateField';
import { GradientButton } from '../../components/ui/GradientButton';
import { PressableScale } from '../../components/ui/PressableScale';
import { Screen } from '../../components/ui/Screen';
import { ScreenHeader, SectionTitle } from '../../components/ui/ScreenHeader';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Sheet } from '../../components/ui/Sheet';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { useCouple } from '../../hooks/useCouple';
import { api, errorMessage } from '../../services/api';
import { haptic } from '../../services/haptics';
import { pickPhoto, postForm } from '../../services/photos';
import { applyProfile, loadCouple, signOut } from '../../services/session';
import { toast } from '../../services/toast';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { daysSince } from '../../utils/dates';

const toDate = (value?: string | null) => (value ? new Date(value) : null);

export const SettingsScreen: React.FC = () => {
  const { theme, mode, setMode } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const dates = useAppSelector((s) => s.couple);
  const { me, partner } = useCouple();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ displayName: '', username: '', bio: '' });
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState<'photo' | 'profile' | 'unpair' | null>(null);
  const [parting, setParting] = useState(false);
  const days = daysSince(dates.relationshipStartDate);
  const alerts = user?.preferences?.notifications;

  const changePhoto = async () => {
    const photo = await pickPhoto();
    if (!photo) return;
    setBusy('photo');
    try {
      const { user: saved } = await postForm('/users/me/avatar', {}, { field: 'avatar', file: photo });
      applyProfile(dispatch, saved);
    } catch (err) {
      toast(errorMessage(err, 'Could not change your photo. Try again.'), 'error');
    } finally {
      setBusy(null);
    }
  };

  const saveProfile = async () => {
    const displayName = form.displayName.trim();
    const username = form.username.trim();
    if (displayName.length < 2) return setProblem('Your name needs at least 2 letters.');
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) return setProblem('A username has at least 3 letters, numbers or _.');
    setBusy('profile');
    try {
      const res = await api.patch('/users/me', { displayName, username, bio: form.bio.trim() });
      applyProfile(dispatch, res.data.data);
      haptic('success');
      setEditing(false);
    } catch (err) {
      setProblem(errorMessage(err, 'Could not save your profile. Try again.'));
    } finally {
      setBusy(null);
    }
  };

  const saveDate = async (change: { relationshipStartDate?: string; anniversaryDate?: string }) => {
    try {
      await api.patch('/couples/me/dates', change);
      haptic('success');
      if (user) await loadCouple(dispatch, user.id);
    } catch (err) {
      toast(errorMessage(err, 'Could not save the date. Try again.'), 'error');
    }
  };

  const setAlert = async (key: 'messages' | 'games', on: boolean) => {
    if (!user) return;
    const show = (value: boolean) => applyProfile(dispatch, { ...user, preferences: { ...user.preferences, notifications: { ...alerts, [key]: value } } });
    show(on);
    try {
      await api.patch('/users/me/preferences', { notifications: { [key]: on } });
    } catch (err) {
      show(!on);
      toast(errorMessage(err, 'Could not save it. Try again.'), 'error');
    }
  };

  // The server then tells both phones through `couple:unpaired`.
  const unpair = async () => {
    setBusy('unpair');
    try {
      await api.post('/couples/me/unpair', { confirm: true });
      setParting(false);
    } catch (err) {
      toast(errorMessage(err, 'That did not work. Try again.'), 'error');
    } finally {
      setBusy(null);
    }
  };

  const alertRow = (key: 'messages' | 'games', title: string, detail: string) => (
    <View style={styles.row}>
      <View style={styles.flex}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
      <Switch
        accessibilityLabel={title}
        value={alerts?.[key] !== false}
        onValueChange={(on) => setAlert(key, on)}
        trackColor={{ false: theme.colors.border, true: theme.colors.roseInk }}
        thumbColor="#FFFFFF"
      />
    </View>
  );

  return (
    <Screen header={<ScreenHeader title="Settings" />} gap={34}>
      <View style={styles.profile}>
        <PressableScale onPress={changePhoto} disabled={busy === 'photo'} accessibilityLabel="Change your photo" style={busy === 'photo' && styles.waiting}>
          <Avatar name={me.name} uri={me.avatarUrl} size={88} tone="violet" />
          <View style={styles.camera}>
            <Camera size={15} color={theme.colors.text} strokeWidth={1.8} />
          </View>
        </PressableScale>
        <View style={styles.flex}>
          <Text style={styles.name}>{me.name}</Text>
          <Text style={styles.detail}>@{user?.username}</Text>
          {user?.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}
          <Text
            style={styles.link}
            accessibilityRole="button"
            suppressHighlighting
            onPress={() => {
              setForm({ displayName: user?.displayName ?? '', username: user?.username ?? '', bio: user?.bio ?? '' });
              setProblem('');
              setEditing(true);
            }}
          >
            Edit profile
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle title={`You and ${partner.name}`} />
        {days !== null && <Text style={styles.detail}>{days === 1 ? 'One day together' : `${days.toLocaleString()} days together`}</Text>}
        <DateField label="Together since" value={toDate(dates.relationshipStartDate)} max={new Date()} placeholder="The day it all began" onChange={(date) => saveDate({ relationshipStartDate: date.toISOString() })} />
        <DateField label="Anniversary" value={toDate(dates.anniversaryDate)} placeholder="The same day, unless you choose another" onChange={(date) => saveDate({ anniversaryDate: date.toISOString() })} />
      </View>

      <View style={styles.section}>
        <SectionTitle title="Appearance" />
        <SegmentedControl options={['light', 'dark', 'system'] as const} value={mode} onChange={setMode} labels={{ light: 'Light', dark: 'Dark', system: 'Like my phone' }} />
      </View>

      <View>
        <SectionTitle title="While you use the app" />
        {alertRow('messages', 'New messages', 'Show them on top of other pages')}
        <View style={styles.rule} />
        {alertRow('games', 'Game invitations', 'Show them right away, on any page')}
      </View>

      <View style={styles.section}>
        <SectionTitle title="Privacy" />
        <Text style={styles.body}>
          Only you and {partner.name} can open what you share here. Messages and photos are stored on the Together server and are not end-to-end encrypted.
        </Text>
      </View>

      <View style={styles.leave}>
        <GradientButton title="Sign out" variant="soft" onPress={() => signOut(dispatch)} />
        <GradientButton title={`Disconnect from ${partner.name}`} variant="ghost" onPress={() => setParting(true)} />
      </View>

      <Sheet visible={editing} title="Your profile" onClose={() => setEditing(false)}>
        <CustomInput label="Name" value={form.displayName} maxLength={50} onChangeText={(displayName) => setForm({ ...form, displayName })} />
        <CustomInput label="Username" value={form.username} maxLength={30} autoCapitalize="none" autoCorrect={false} onChangeText={(username) => setForm({ ...form, username })} />
        <CustomInput label="About you (optional)" value={form.bio} maxLength={240} multiline error={problem} onChangeText={(bio) => setForm({ ...form, bio })} />
        <GradientButton title="Save" loading={busy === 'profile'} onPress={saveProfile} />
      </Sheet>

      <Sheet
        visible={parting}
        title={`Disconnect from ${partner.name}?`}
        subtitle="Your shared space closes on both phones right away. Your messages, photos and letters can no longer be opened from the app."
        onClose={() => setParting(false)}
      >
        <GradientButton title="Stay connected" onPress={() => setParting(false)} />
        <GradientButton title="Disconnect" variant="ghost" loading={busy === 'unpair'} onPress={unpair} />
      </Sheet>
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  waiting: { opacity: 0.5 },
  camera: { position: 'absolute', right: -2, bottom: -2, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.card, borderWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.hairline },
  name: { ...Typography.h1, fontWeight: '400', color: theme.colors.text },
  bio: { ...Typography.body, color: theme.colors.text, marginTop: 6 },
  link: { ...Typography.label, fontSize: 14, color: theme.colors.roseInk, paddingVertical: 8 },
  section: { gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14 },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.hairline },
  rowTitle: { ...Typography.h3, fontWeight: '500', color: theme.colors.text },
  detail: { ...Typography.label, fontWeight: '400', color: theme.colors.textSecondary },
  body: { ...Typography.body, color: theme.colors.textSecondary },
  leave: { gap: 8 },
}));
