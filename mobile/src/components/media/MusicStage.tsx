import React, { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { notify } from '../../services/socket';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';
import { LiveState } from '../../types/realtime';
import { spotifyUrl } from './links';
import { spotifyPage } from './playerPages';
import { PlayerUnavailable } from './PlayerUnavailable';
import { StageStatus } from './StageStatus';
import { Turntable } from './Turntable';
import { useSharedPlayer } from './useSharedPlayer';
import { PAGE_ORIGIN, WebView } from './webView';

type MusicRoom = NonNullable<LiveState['media']['music']>;
const EMBED_HEIGHT = 152;

const Player: React.FC<{ room: MusicRoom; uri: string; onPlaying: (playing: boolean) => void; children: (inStep: boolean) => React.ReactNode }> = ({
  room, uri, onPlaying, children,
}) => {
  const { webView, onMessage, tick, inStep } = useSharedPlayer(room, ({ playing, positionSec }) =>
    notify('media:music', { track: uri, title: room.track, artworkUrl: room.artworkUrl, playing, positionSec }),
  );
  const source = useMemo(() => ({ html: spotifyPage(uri), baseUrl: PAGE_ORIGIN }), [uri]);
  const playing = Boolean(tick?.playing);
  useEffect(() => onPlaying(playing), [onPlaying, playing]);

  return (
    <>
      {children(inStep)}
      <View style={styles.embed}>
        {WebView ? (
          <WebView
            ref={webView}
            source={source}
            originWhitelist={['*']}
            onMessage={(event) => onMessage(event.nativeEvent.data)}
            onShouldStartLoadWithRequest={(request) => /^(https?|about|data):/.test(request.url)}
            allowsInlineMediaPlayback
            allowsProtectedMedia
            mediaPlaybackRequiresUserAction={false}
            setSupportMultipleWindows={false}
            scrollEnabled={false}
            style={styles.web}
          />
        ) : (
          <PlayerUnavailable url={spotifyUrl(uri)} action="Open in Spotify" message="Install the new build to listen here." />
        )}
      </View>
    </>
  );
};

/** One record, two rooms. */
export const MusicStage: React.FC<{ room: LiveState['media']['music']; width: number; onPlaying: (playing: boolean) => void }> = ({ room, width, onPlaying }) => {
  const { theme } = useTheme();
  const disc = Math.min(width * 0.46, 190);
  const uri = room?.uri ?? null;

  return (
    <LinearGradient colors={theme.gradients.night} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={[styles.stage, Shadows.soft]}>
      {room && uri ? (
        <Player key={uri} room={room} uri={uri} onPlaying={onPlaying}>
          {(inStep) => (
            <>
              <View style={styles.deck}>
                <Turntable size={disc} artworkUrl={room.artworkUrl} playing={room.isPlaying} />
              </View>
              <Text style={styles.title} numberOfLines={2}>
                {room.track}
              </Text>
              <StageStatus verb="listening" playing={room.isPlaying} inStep={inStep} />
            </>
          )}
        </Player>
      ) : (
        <View style={styles.empty}>
          <Turntable size={disc} playing={false} />
          <Text style={[styles.title, styles.emptyTitle]}>What’s our song tonight?</Text>
          <Text style={styles.emptyText}>Pick a song, album or playlist from Spotify and hear it together.</Text>
        </View>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  stage: { borderRadius: Radii.xl, padding: 16, gap: 14 },
  deck: { alignItems: 'center', paddingVertical: 6 },
  title: { ...Typography.h2, textAlign: 'center', color: '#FFFFFF' },
  embed: { height: EMBED_HEIGHT, borderRadius: 14, overflow: 'hidden' },
  web: { flex: 1, backgroundColor: 'transparent', opacity: 0.99 },
  empty: { alignItems: 'center', paddingVertical: 8 },
  emptyTitle: { marginTop: 18 },
  emptyText: { ...Typography.body, color: '#DCC7E8', textAlign: 'center', marginTop: 4 },
});
