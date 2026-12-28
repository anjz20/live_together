import { useIsFocused } from '@react-navigation/native';
import { Link2, Music, Search } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LiveCoupleStatus } from '../../components/live/LiveCoupleStatus';
import { lookUp, spotifyUri, videoThumbnail, videoUrl, youtubeId } from '../../components/media/links';
import { MediaBrowser } from '../../components/media/MediaBrowser';
import { MusicStage } from '../../components/media/MusicStage';
import { VideoStage } from '../../components/media/VideoStage';
import { WebView } from '../../components/media/webView';
import { CustomInput } from '../../components/ui/CustomInput';
import { GradientButton } from '../../components/ui/GradientButton';
import { PressableScale } from '../../components/ui/PressableScale';
import { Screen } from '../../components/ui/Screen';
import { SectionTitle, TabHeader } from '../../components/ui/ScreenHeader';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { useAppSelector } from '../../hooks/useAppStore';
import { useLayout } from '../../hooks/useLayout';
import { useResource } from '../../hooks/useResource';
import { haptic } from '../../services/haptics';
import { notify, request } from '../../services/socket';
import { toast } from '../../services/toast';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';

type Mode = 'video' | 'song';

interface MusicRoomResponse {
  room: { recentlyPlayed: { id: string; title: string; artworkUrl?: string }[] };
}

export const TogetherHubScreen: React.FC<{ route?: { params?: { mode?: Mode } } }> = ({ route }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { contentWidth } = useLayout();
  const focused = useIsFocused();
  const epoch = useAppSelector((s) => s.live.epoch);
  const isPreview = useAppSelector((s) => s.live.connection === 'idle');
  const media = useAppSelector((s) => s.live.state?.media);
  const video = media?.video ?? null;
  const music = media?.music ?? null;

  const [mode, setMode] = useState<Mode>('video');
  const wanted = route?.params;
  useEffect(() => {
    if (wanted?.mode) setMode(wanted.mode);
  }, [wanted]);
  const [browsing, setBrowsing] = useState<Mode | null>(null);
  const [link, setLink] = useState('');
  const [linkError, setLinkError] = useState('');
  const [starting, setStarting] = useState(false);
  const [videoOn, setVideoOn] = useState(false);
  const [musicOn, setMusicOn] = useState(false);

  const videos = useResource<{ videoUrl: string; title: string }[]>('/watch-rooms/recent', []);
  const songs = useResource<MusicRoomResponse | null>('/music/room', null);
  const { reload: reloadVideos } = videos;
  const { reload: reloadSongs } = songs;
  useEffect(() => void reloadVideos(), [reloadVideos, video?.url]);
  useEffect(() => void reloadSongs(), [reloadSongs, music?.uri]);

  // You count as "here" while this page is open, or while its player keeps going on another tab.
  const isHere = focused || videoOn || musicOn;
  useEffect(() => notify('media:lounge', { open: isHere }), [isHere, epoch]);
  useEffect(() => () => notify('media:lounge', { open: false }), []);

  // When your partner starts something, the page turns to it.
  const videoPlaying = Boolean(video?.isPlaying);
  const musicPlaying = Boolean(music?.isPlaying && music.uri);
  useEffect(() => {
    if (videoPlaying) setMode('video');
  }, [videoPlaying]);
  useEffect(() => {
    if (musicPlaying) setMode('song');
  }, [musicPlaying]);

  const play = useCallback(async (kind: Mode, source: string, known?: { title: string; artworkUrl?: string }) => {
    setStarting(true);
    const details = known ?? (await lookUp(kind, source));
    const ack =
      kind === 'video'
        ? await request('media:youtube', { url: source, title: details.title, playing: true, positionSec: 0 })
        : await request('media:music', { track: source, title: details.title, artworkUrl: details.artworkUrl, playing: true, positionSec: 0 });
    setStarting(false);
    if (ack.success) {
      haptic('success');
      setLink('');
      setMode(kind);
    } else toast(ack.error ?? 'Could not start it. Try again.', 'error');
  }, []);

  const choose = (raw: string) => {
    if (isPreview) return toast('This is a preview. Sign in with your partner to play together.');
    const id = youtubeId(raw);
    if (id) return play('video', videoUrl(id));
    if (spotifyUri(raw)) return play('song', raw.trim());
    haptic('warning');
    setLinkError(mode === 'video' ? 'That is not a YouTube video link.' : 'That is not a Spotify link.');
  };

  const isVideo = mode === 'video';
  const recentSongs = songs.data?.room.recentlyPlayed ?? [];
  const recent = isVideo
    ? videos.data.map((item) => ({
        key: item.videoUrl,
        title: item.title,
        art: videoThumbnail(youtubeId(item.videoUrl) ?? ''),
        onPress: () => play('video', item.videoUrl, { title: item.title }),
      }))
    : recentSongs.map((item) => ({
        key: item.id,
        title: item.title,
        art: item.artworkUrl,
        onPress: () => play('song', item.id, { title: item.title, artworkUrl: item.artworkUrl }),
      }));

  return (
    <Screen tabbed header={<TabHeader title="Together" subtitle="One screen, one song, wherever you both are" />}>
      <LiveCoupleStatus variant="strip" />
      <SegmentedControl options={['video', 'song'] as const} value={mode} onChange={setMode} labels={{ video: 'Watch', song: 'Listen' }} />

      {/* Both players stay mounted, so looking around on one side never stops the other. */}
      <View style={isVideo ? undefined : styles.parked} pointerEvents={isVideo ? 'auto' : 'none'}>
        <VideoStage room={video} width={contentWidth} onPlaying={setVideoOn} />
      </View>
      <View style={isVideo ? styles.parked : undefined} pointerEvents={isVideo ? 'none' : 'auto'}>
        <MusicStage room={music} width={contentWidth} onPlaying={setMusicOn} />
      </View>

      <View style={styles.pick}>
        {WebView && (
          <GradientButton
            title={isVideo ? 'Find a video on YouTube' : 'Find a song on Spotify'}
            icon={<Search size={17} color={theme.colors.white} />}
            onPress={() => (isPreview ? choose('') : setBrowsing(mode))}
            loading={starting}
          />
        )}
        <CustomInput
          placeholder={isVideo ? 'or paste a YouTube link' : 'or paste a Spotify link'}
          accessibilityLabel={isVideo ? 'YouTube link' : 'Spotify link'}
          value={link}
          onChangeText={(value) => {
            setLink(value);
            setLinkError('');
            // A pasted link is a decision already made.
            if (youtubeId(value) || spotifyUri(value)) choose(value);
          }}
          onSubmitEditing={() => link.trim() && choose(link)}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="go"
          error={linkError}
          leftIcon={<Link2 size={18} color={theme.colors.textSecondary} />}
        />
      </View>

      {recent.length > 0 && (
        <View style={styles.recent}>
          <SectionTitle title={isVideo ? 'Watched together' : 'Our songs'} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
            {recent.map((item) => (
              <PressableScale key={item.key} onPress={item.onPress} accessibilityLabel={`Play ${item.title} again`} style={isVideo ? styles.videoItem : styles.songItem}>
                <View style={isVideo ? styles.videoArt : styles.songArt}>
                  {item.art ? <Image source={{ uri: item.art }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : <Music size={24} color={theme.colors.violetInk} />}
                </View>
                <Text style={styles.itemTitle} numberOfLines={2}>
                  {item.title}
                </Text>
              </PressableScale>
            ))}
          </ScrollView>
        </View>
      )}

      <MediaBrowser kind={browsing} onClose={() => setBrowsing(null)} onPick={choose} />
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  parked: { position: 'absolute', left: -4000, width: '100%', opacity: 0 },
  pick: { gap: 10 },
  recent: { gap: 10 },
  shelf: { gap: 12, paddingRight: 8 },
  videoItem: { width: 164, gap: 7 },
  songItem: { width: 112, gap: 7 },
  videoArt: { width: '100%', aspectRatio: 16 / 9, borderRadius: Radii.sm, overflow: 'hidden', backgroundColor: theme.colors.violetTint },
  songArt: { width: '100%', aspectRatio: 1, borderRadius: Radii.sm, overflow: 'hidden', backgroundColor: theme.colors.violetTint, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { ...Typography.caption, color: theme.colors.text },
}));
