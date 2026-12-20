import { Film, Music, Pause, Phone, Play, Radio, SkipBack, SkipForward, UserPlus, Video } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { GradientButton } from '../../components/ui/GradientButton';
import { RootState } from '../../store';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

export const TogetherHubScreen: React.FC = () => {
  const { theme } = useTheme();
  const partnerName = useSelector((s: RootState) => s.couple.partner?.displayName) || 'Liam';
  const [playing, setPlaying] = useState(true);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={[styles.title, { color: theme.colors.text }]}>Together</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Listen, watch, and talk in real time
          </Text>
        </View>

        {/* Listen Together Card */}
        <LinearGradient colors={['#3C234B', '#281633']} style={[styles.musicCard, Shadows.soft]}>
          <View style={styles.musicTop}>
            <Text style={styles.musicLabel}>Listen together</Text>
            <View style={styles.syncedPill}>
              <Radio size={12} color="#E6D5FF" />
              <Text style={styles.syncedText}>Synced</Text>
            </View>
          </View>

          <View style={styles.trackRow}>
            <LinearGradient colors={['#8E6BA8', '#523468']} style={styles.albumArt}>
              <Music size={22} color="#FFFFFF" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.trackTitle}>Midnight Lavender</Text>
              <Text style={styles.trackSub}>Shared playlist • Late Night Drive</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>1:48</Text>
            <Text style={styles.timeText}>3:12</Text>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity onPress={() => Alert.alert('Music Room', 'Previous track')}>
              <SkipBack size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.playCircle} onPress={() => setPlaying(!playing)}>
              {playing ? <Pause size={20} color="#281633" /> : <Play size={20} color="#281633" />}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Alert.alert('Music Room', 'Next track')}>
              <SkipForward size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Watch Together Card */}
        <View style={[styles.watchCard, Shadows.card]}>
          <LinearGradient colors={['#2C1E38', '#5A3A6E']} style={styles.movieBanner}>
            <Film size={30} color="#F5E9FF" />
          </LinearGradient>
          <View style={styles.watchBody}>
            <View style={styles.watchHeader}>
              <View>
                <Text style={[styles.watchTitle, { color: theme.colors.text }]}>Watch together</Text>
                <Text style={[styles.watchSub, { color: theme.colors.textSecondary }]}>Past Lives • Room ready</Text>
              </View>
              <TouchableOpacity
                style={styles.invitePill}
                onPress={() => Alert.alert('Invite', `Invited ${partnerName} to movie night!`)}
              >
                <UserPlus size={13} color="#7B3FE4" />
                <Text style={styles.inviteText}>Invite</Text>
              </TouchableOpacity>
            </View>
            <GradientButton
              title="Start movie night"
              onPress={() => Alert.alert('Watch Room', 'Private movie room ready!')}
            />
          </View>
        </View>

        {/* Audio & Video Call Cards */}
        <View style={styles.callRow}>
          <TouchableOpacity
            style={[styles.callCard, Shadows.card]}
            onPress={() => Alert.alert('Audio Call', `Calling ${partnerName}...`)}
          >
            <View style={[styles.callIcon, { backgroundColor: '#FCEAF2' }]}>
              <Phone size={20} color="#E65D8E" />
            </View>
            <Text style={[styles.callTitle, { color: theme.colors.text }]}>Audio call</Text>
            <Text style={[styles.callSub, { color: theme.colors.textSecondary }]}>{partnerName} is available</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.callCard, Shadows.card]}
            onPress={() => Alert.alert('Video Call', `Starting HD video call with ${partnerName}...`)}
          >
            <View style={[styles.callIcon, { backgroundColor: '#F2EAFF' }]}>
              <Video size={20} color="#7B3FE4" />
            </View>
            <Text style={[styles.callTitle, { color: theme.colors.text }]}>Video call</Text>
            <Text style={[styles.callSub, { color: theme.colors.textSecondary }]}>HD • Encrypted</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, paddingBottom: 110, gap: Spacing.md },
  title: { ...Typography.h1, fontSize: 26, fontWeight: '800' },
  subtitle: { ...Typography.body, fontSize: 13, marginTop: 2 },
  musicCard: { borderRadius: Radii.xl, padding: Spacing.lg, gap: 14 },
  musicTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  musicLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600' },
  syncedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(123, 63, 228, 0.55)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  syncedText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  trackRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  albumArt: { width: 54, height: 54, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  trackTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  trackSub: { color: 'rgba(255,255,255,0.72)', fontSize: 12, marginTop: 2 },
  progressTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 2, overflow: 'hidden' },
  progressFill: { width: '58%', height: '100%', backgroundColor: '#E65D8E', borderRadius: 2 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -8 },
  timeText: { color: 'rgba(255,255,255,0.65)', fontSize: 11 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28, marginTop: 2 },
  playCircle: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  watchCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, overflow: 'hidden' },
  movieBanner: { height: 120, alignItems: 'center', justifyContent: 'center' },
  watchBody: { padding: Spacing.md, gap: 14 },
  watchHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  watchTitle: { ...Typography.h3, fontSize: 17, fontWeight: '700' },
  watchSub: { ...Typography.caption, fontSize: 12, marginTop: 2 },
  invitePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F2EAFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  inviteText: { color: '#7B3FE4', fontWeight: '700', fontSize: 12 },
  callRow: { flexDirection: 'row', gap: 12 },
  callCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: Spacing.md, gap: 6 },
  callIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  callTitle: { ...Typography.h3, fontSize: 15, fontWeight: '700' },
  callSub: { ...Typography.caption, fontSize: 12 },
});
