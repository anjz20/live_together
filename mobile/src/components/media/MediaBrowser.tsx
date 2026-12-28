import { ArrowLeft, X } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, Text, View } from 'react-native';
import type { WebView as WebViewType } from 'react-native-webview';
import { useLayout } from '../../hooks/useLayout';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Shadows, Typography } from '../../theme/tokens';
import { GradientButton } from '../ui/GradientButton';
import { IconButton } from '../ui/IconButton';
import { spotifyUri, youtubeId } from './links';
import { WebView } from './webView';

const SITES = {
  video: { home: 'https://m.youtube.com', title: 'YouTube', hint: 'Tap any video to play it for both of you' },
  song: { home: 'https://open.spotify.com/search', title: 'Spotify', hint: 'Open a song, album or playlist, then play it together' },
};

interface Props {
  kind: 'video' | 'song' | null;
  onClose: () => void;
  onPick: (url: string) => void;
}

/** The real YouTube or Spotify site, so everything on it can be found and chosen. */
export const MediaBrowser: React.FC<Props> = ({ kind, onClose, onPick }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { insets } = useLayout();
  const webView = useRef<WebViewType>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [song, setSong] = useState<string | null>(null);

  if (!kind || !WebView) return null;
  const site = SITES[kind];
  const close = () => {
    setSong(null);
    setCanGoBack(false);
    onClose();
  };

  return (
    <Modal visible animationType="slide" onRequestClose={() => (canGoBack ? webView.current?.goBack() : close())} statusBarTranslucent>
      <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
        <View style={styles.header}>
          <IconButton label="Back" tinted disabled={!canGoBack} onPress={() => webView.current?.goBack()}>
            <ArrowLeft size={18} color={theme.colors.violetInk} />
          </IconButton>
          <View style={styles.words}>
            <Text style={styles.title}>{site.title}</Text>
            <Text style={styles.hint} numberOfLines={1}>
              {site.hint}
            </Text>
          </View>
          <IconButton label="Close" tinted onPress={close}>
            <X size={18} color={theme.colors.violetInk} />
          </IconButton>
        </View>
        <WebView
          ref={webView}
          source={{ uri: site.home }}
          // Sites try to jump into their own apps. This one stays here.
          onShouldStartLoadWithRequest={(request) => /^(https?|about|data|blob):/.test(request.url)}
          originWhitelist={['*']}
          onNavigationStateChange={(state) => {
            setCanGoBack(state.canGoBack);
            if (kind === 'video') {
              if (youtubeId(state.url)) {
                close();
                onPick(state.url);
              }
            } else setSong(spotifyUri(state.url) ? state.url : null);
          }}
          allowsInlineMediaPlayback
          allowsProtectedMedia
          setSupportMultipleWindows={false}
          startInLoadingState
          renderLoading={() => (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
          )}
          style={styles.web}
        />
        {song && (
          <View style={[styles.pick, { paddingBottom: Math.max(insets.bottom, 14) }]}>
            <GradientButton
              title={`Play this ${spotifyUri(song)?.split(':')[1] ?? 'song'} together`}
              onPress={() => {
                close();
                onPick(song);
              }}
            />
          </View>
        )}
      </View>
    </Modal>
  );
};

const useStyles = createStyles((theme) => ({
  page: { flex: 1, backgroundColor: theme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 10 },
  words: { flex: 1, alignItems: 'center' },
  title: { ...Typography.h3, color: theme.colors.text },
  hint: { ...Typography.caption, color: theme.colors.textSecondary },
  web: { flex: 1 },
  loading: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background },
  pick: { paddingHorizontal: 18, paddingTop: 12, backgroundColor: theme.colors.card, ...Shadows.soft },
}));
