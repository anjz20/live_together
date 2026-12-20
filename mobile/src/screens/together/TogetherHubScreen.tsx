import { Film, Music, Pause, Phone, Play, Radio, SkipBack, SkipForward, UserPlus, Video } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { GradientButton } from '../../components/ui/GradientButton';
import { getSocket } from '../../services/socket';
import { RootState } from '../../store';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

export const TogetherHubScreen: React.FC = () => {
  const { theme } = useTheme();
  const partnerName = useSelector((s: RootState) => s.couple.partner?.displayName) || 'Partner';
  const [playing, setPlaying] = useState(false);
  const [spotifyUrl, setSpotifyUrl] = useState('Midnight Lavender');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [moviePlaying, setMoviePlaying] = useState(false);
  const [activeCall, setActiveCall] = useState<{ type: 'audio' | 'video'; status: string } | null>(null);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onMusic = (data: { playing: boolean; track?: string }) => {
      setPlaying(data.playing);
      if (data.track) setSpotifyUrl(data.track);
    };
    const onYoutube = (data: { playing: boolean; url?: string }) => {
      setMoviePlaying(data.playing);
      if (data.url !== undefined) setYoutubeUrl(data.url);
    };
    const onIncomingCall = (data: { callId: string; type: 'audio' | 'video' }) => {
      Alert.alert(
        `Incoming ${data.type === 'video' ? 'Video' : 'Audio'} Call`,
        `${partnerName} is calling you...`,
        [
          { text: 'Decline', style: 'cancel' },
          {
            text: 'Accept',
            onPress: () => {
              socket.emit('call:answer', { callId: data.callId, sdp: null });
              setActiveCall({ type: data.type, status: 'Connected' });
            },
          },
        ],
      );
    };
    const onCallAnswered = () => {
      setActiveCall((prev) => (prev ? { ...prev, status: 'Connected' } : null));
    };

    socket.on('media:music', onMusic);
    socket.on('media:youtube', onYoutube);
    socket.on('call:incoming', onIncomingCall);
    socket.on('call:answered', onCallAnswered);
    return () => {
      socket.off('media:music', onMusic);
      socket.off('media:youtube', onYoutube);
      socket.off('call:incoming', onIncomingCall);
      socket.off('call:answered', onCallAnswered);
    };
  }, [partnerName]);

  const toggleMusic = () => {
    const next = !playing;
    setPlaying(next);
    getSocket()?.emit('media:music', { playing: next, track: spotifyUrl });
  };

  const toggleYoutube = () => {
    const next = !moviePlaying;
    setMoviePlaying(next);
    getSocket()?.emit('media:youtube', { playing: next, url: youtubeUrl });
  };

  const startCall = (type: 'audio' | 'video') => {
    setActiveCall({ type, status: `Calling ${partnerName}...` });
    getSocket()?.emit('call:offer', { type, sdp: null, receiverId: partnerName });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={[styles.title, { color: theme.colors.text }]}>Together</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Listen on Spotify, watch YouTube, and talk in real time
          </Text>
        </View>

        {/* Listen Together (Spotify Sync) */}
        <LinearGradient colors={['#3C234B', '#281633']} style={[styles.musicCard, Shadows.soft]}>
          <View style={styles.musicTop}>
            <Text style={styles.musicLabel}>Spotify • Listen together</Text>
            <View style={styles.syncedPill}>
              <Radio size={12} color="#E6D5FF" />
              <Text style={styles.syncedText}>{playing ? 'Playing' : 'Synced'}</Text>
            </View>
          </View>

          <View style={styles.trackRow}>
            <LinearGradient colors={['#8E6BA8', '#523468']} style={styles.albumArt}>
              <Music size={22} color="#FFFFFF" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <TextInput
                value={spotifyUrl}
                onChangeText={setSpotifyUrl}
                placeholder="Paste Spotify track or playlist..."
                placeholderTextColor="rgba(255,255,255,0.5)"
                style={styles.trackInput}
              />
              <Text style={styles.trackSub}>Shared Spotify session</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: playing ? '65%' : '30%' }]} />
          </View>

          <View style={styles.controls}>
            <TouchableOpacity onPress={() => getSocket()?.emit('media:music', { playing, track: spotifyUrl })}>
              <SkipBack size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.playCircle} onPress={toggleMusic}>
              {playing ? <Pause size={20} color="#281633" /> : <Play size={20} color="#281633" />}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => getSocket()?.emit('media:music', { playing, track: spotifyUrl })}>
              <SkipForward size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Watch Together (YouTube Sync) */}
        <View style={[styles.watchCard, Shadows.card]}>
          <LinearGradient colors={['#2C1E38', '#5A3A6E']} style={styles.movieBanner}>
            <Film size={30} color="#F5E9FF" />
            {moviePlaying && <Text style={styles.liveBadge}>● SYNCED YOUTUBE</Text>}
          </LinearGradient>
          <View style={styles.watchBody}>
            <View style={styles.watchHeader}>
              <View>
                <Text style={[styles.watchTitle, { color: theme.colors.text }]}>YouTube • Watch together</Text>
                <Text style={[styles.watchSub, { color: theme.colors.textSecondary }]}>
                  {moviePlaying ? 'Playing in sync' : 'Paste a YouTube link below'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.invitePill}
                onPress={() => Alert.alert('Invite', `Invited ${partnerName} to watch YouTube together!`)}
              >
                <UserPlus size={13} color="#7B3FE4" />
                <Text style={styles.inviteText}>Invite</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              value={youtubeUrl}
              onChangeText={setYoutubeUrl}
              placeholder="https://youtube.com/watch?v=..."
              placeholderTextColor={theme.colors.textSecondary}
              style={[styles.urlInput, { color: theme.colors.text, borderColor: theme.colors.border }]}
            />
            <GradientButton
              title={moviePlaying ? 'Pause YouTube sync' : 'Start YouTube party'}
              onPress={toggleYoutube}
            />
          </View>
        </View>

        {/* Audio & Video Call Cards */}
        {activeCall && (
          <View style={[styles.callBanner, Shadows.card]}>
            <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>
              {activeCall.type === 'video' ? 'Video Call' : 'Audio Call'} • {activeCall.status}
            </Text>
            <TouchableOpacity onPress={() => setActiveCall(null)} style={styles.endCallBtn}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>End</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.callRow}>
          <TouchableOpacity
            style={[styles.callCard, Shadows.card]}
            onPress={() => startCall('audio')}
          >
            <View style={[styles.callIcon, { backgroundColor: '#FCEAF2' }]}>
              <Phone size={20} color="#E65D8E" />
            </View>
            <Text style={[styles.callTitle, { color: theme.colors.text }]}>Audio call</Text>
            <Text style={[styles.callSub, { color: theme.colors.textSecondary }]}>{partnerName} is available</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.callCard, Shadows.card]}
            onPress={() => startCall('video')}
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
  trackInput: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', padding: 0 },
  trackSub: { color: 'rgba(255,255,255,0.72)', fontSize: 12, marginTop: 2 },
  progressTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#E65D8E', borderRadius: 2 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28, marginTop: 2 },
  playCircle: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  watchCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, overflow: 'hidden' },
  movieBanner: { height: 110, alignItems: 'center', justifyContent: 'center', gap: 6 },
  liveBadge: { color: '#FF7EB3', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  watchBody: { padding: Spacing.md, gap: 12 },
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
  urlInput: { borderWidth: 1, borderRadius: Radii.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  callRow: { flexDirection: 'row', gap: 12 },
  callCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: Spacing.md, gap: 6 },
  callIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  callTitle: { ...Typography.h3, fontSize: 15, fontWeight: '700' },
  callSub: { ...Typography.caption, fontSize: 12 },
  callBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#7B3FE4',
    borderRadius: Radii.xl,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  endCallBtn: { backgroundColor: '#D6335C', paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radii.pill },
});
