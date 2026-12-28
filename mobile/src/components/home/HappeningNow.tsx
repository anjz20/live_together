import { Clapperboard, Music2 } from 'lucide-react-native';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { useCouple } from '../../hooks/useCouple';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { GAMES } from '../games/gameCatalog';
import { GameArt } from '../games/art/GameArt';
import { useGameStatuses } from '../games/gameStatus';
import { videoThumbnail, youtubeId } from '../media/links';
import { PressableScale } from '../ui/PressableScale';

interface Item {
  key: string;
  art: React.ReactNode;
  title: string;
  detail: string;
  action: string;
  open: () => void;
}

/** Whatever is in motion between you, from the live state. Shows nothing when nothing is. */
export const HappeningNow: React.FC<{ onNavigate: (screen: string, params?: object) => void }> = ({ onNavigate }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { live } = useCouple();
  const statusOf = useGameStatuses();
  if (!live) return null;

  const items: Item[] = [];
  const { video, music } = live.media;
  if (video?.isPlaying) {
    const id = youtubeId(video.url);
    items.push({
      key: 'video',
      art: id ? <Image source={{ uri: videoThumbnail(id) }} style={styles.image} /> : <Clapperboard size={22} color={theme.colors.text} strokeWidth={1.6} />,
      title: video.title || 'A video',
      detail: 'Playing now',
      action: 'Watch',
      open: () => onNavigate('Together', { mode: 'video' }),
    });
  }
  if (music?.isPlaying) {
    items.push({
      key: 'music',
      art: music.artworkUrl ? <Image source={{ uri: music.artworkUrl }} style={styles.image} /> : <Music2 size={22} color={theme.colors.text} strokeWidth={1.6} />,
      title: music.track || 'A song',
      detail: 'Playing now',
      action: 'Listen',
      open: () => onNavigate('Together', { mode: 'song' }),
    });
  }
  for (const game of live.games) {
    const status = statusOf(game.gameType);
    if (!status) continue;
    const info = GAMES[game.gameType];
    items.push({ key: game.sessionId, art: <GameArt type={game.gameType} width={42} />, title: info.title, detail: status.label, action: status.action, open: () => onNavigate(info.route) });
  }
  if (items.length === 0) return null;

  return (
    <View style={styles.list}>
      {items.slice(0, 3).map((item) => (
        <PressableScale key={item.key} onPress={item.open} scaleTo={0.985} accessibilityLabel={`${item.title}, ${item.detail}. ${item.action}`} style={styles.row}>
          <View style={styles.art}>{item.art}</View>
          <View style={styles.flex}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.detail} numberOfLines={1}>
              {item.detail}
            </Text>
          </View>
          <Text style={styles.action}>{item.action}</Text>
        </PressableScale>
      ))}
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  list: { gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  art: { width: 54, height: 54, borderRadius: Radii.sm, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.creamTint },
  image: { width: '100%', height: '100%' },
  flex: { flex: 1 },
  title: { ...Typography.h3, fontWeight: '600', color: theme.colors.text },
  detail: { ...Typography.caption, fontWeight: '400', color: theme.colors.textSecondary },
  action: { ...Typography.label, color: theme.colors.roseInk },
}));
