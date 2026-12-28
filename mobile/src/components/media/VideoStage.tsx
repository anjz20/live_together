import React, { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { notify } from '../../services/socket';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';
import { LiveState } from '../../types/realtime';
import { CinemaArt } from './CinemaArt';
import { youtubeId } from './links';
import { youtubePage } from './playerPages';
import { PlayerUnavailable } from './PlayerUnavailable';
import { FlyingReactions, ReactionBar } from './Reactions';
import { StageStatus } from './StageStatus';
import { useSharedPlayer } from './useSharedPlayer';
import { PAGE_ORIGIN, WebView } from './webView';

type VideoRoom = NonNullable<LiveState['media']['video']>;

const Player: React.FC<{ room: VideoRoom; videoId: string; onPlaying: (playing: boolean) => void; children: (inStep: boolean) => React.ReactNode }> = ({
  room, videoId, onPlaying, children,
}) => {
  const { webView, onMessage, error, tick, inStep } = useSharedPlayer(room, ({ playing, positionSec }) =>
    notify('media:youtube', { url: room.url, playing, positionSec }),
  );
  const source = useMemo(() => ({ html: youtubePage(videoId), baseUrl: PAGE_ORIGIN }), [videoId]);
  const playing = Boolean(tick?.playing);
  useEffect(() => onPlaying(playing), [onPlaying, playing]);

  return (
    <>
      <View style={styles.screen}>
        {WebView && (
          <WebView
            ref={webView}
            source={source}
            originWhitelist={['*']}
            onMessage={(event) => onMessage(event.nativeEvent.data)}
            onShouldStartLoadWithRequest={(request) => /^(https?|about|data):/.test(request.url)}
            allowsInlineMediaPlayback
            allowsFullscreenVideo
            mediaPlaybackRequiresUserAction={false}
            setSupportMultipleWindows={false}
            scrollEnabled={false}
            style={styles.web}
          />
        )}
        {(!WebView || error !== null) && (
          <PlayerUnavailable
            url={room.url}
            action="Open in YouTube"
            message={
              !WebView
                ? 'This version of the app was installed before videos were added. Install the new build to watch here.'
                : error === 100
                  ? 'This video was removed or is private. Try another one.'
                  : 'The owner only lets this video play on YouTube. Try another one.'
            }
          />
        )}
      </View>
      {children(inStep)}
    </>
  );
};

/** The shared screen. Whatever either of you does to the player happens on both phones. */
export const VideoStage: React.FC<{ room: LiveState['media']['video']; width: number; onPlaying: (playing: boolean) => void }> = ({ room, width, onPlaying }) => {
  const { theme } = useTheme();
  const videoId = room ? youtubeId(room.url) : null;

  return (
    <LinearGradient colors={theme.gradients.night} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={[styles.stage, Shadows.soft]}>
      {room && videoId ? (
        <Player key={videoId} room={room} videoId={videoId} onPlaying={onPlaying}>
          {(inStep) => (
            <View style={styles.body}>
              <Text style={styles.title} numberOfLines={2}>
                {room.title}
              </Text>
              <StageStatus verb="watching" playing={room.isPlaying} inStep={inStep} />
              <ReactionBar />
            </View>
          )}
        </Player>
      ) : (
        <View style={styles.empty}>
          <CinemaArt width={Math.min(width - 32, 340)} />
          <Text style={styles.emptyTitle}>Two seats, saved for you</Text>
          <Text style={styles.emptyText}>Pick any YouTube video. It plays on both phones at the same moment.</Text>
        </View>
      )}
      <FlyingReactions height={width * 0.7} />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  stage: { borderRadius: Radii.xl, overflow: 'hidden' },
  screen: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000000' },
  // Android draws a web page above its rounded parent unless it is composited slightly transparent.
  web: { flex: 1, backgroundColor: '#000000', opacity: 0.99 },
  body: { padding: 16, gap: 14 },
  title: { ...Typography.h3, color: '#FFFFFF' },
  empty: { alignItems: 'center', paddingTop: 18, paddingBottom: 22, paddingHorizontal: 20 },
  emptyTitle: { ...Typography.h2, color: '#FFFFFF', marginTop: 14 },
  emptyText: { ...Typography.body, color: '#DCC7E8', textAlign: 'center', marginTop: 4 },
});
