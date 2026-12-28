import { ChevronRight, Clapperboard, Music } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { useCouple } from '../../hooks/useCouple';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';
import { GameArt } from '../games/art/GameArt';
import { GAMES } from '../games/gameCatalog';
import { useGameStatuses } from '../games/gameStatus';
import { PressableScale } from '../ui/PressableScale';

interface Item {
  key: string;
  art: React.ReactNode;
  title: string;
  detail: string;
  open: () => void;
}

/** Things already in motion between you. Shows nothing when nothing is. */
export const HappeningNow: React.FC<{ onNavigate: (screen: string, params?: object) => void }> = ({ onNavigate }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { live } = useCouple();
  const statusOf = useGameStatuses();
  if (!live) return null;

  const items: Item[] = [];
  for (const game of live.games) {
    const status = statusOf(game.gameType);
    if (status) {
      const info = GAMES[game.gameType];
      items.push({ key: game.sessionId, art: <GameArt type={game.gameType} width={44} />, title: info.title, detail: status.label, open: () => onNavigate(info.route) });
    }
  }
  const { video, music } = live.media;
  if (video?.isPlaying) {
    items.push({ key: 'video', art: <Clapperboard size={22} color={theme.colors.roseInk} />, title: video.title, detail: 'Playing now', open: () => onNavigate('Together', { mode: 'video' }) });
  }
  if (music?.isPlaying) {
    items.push({ key: 'music', art: <Music size={22} color={theme.colors.violetInk} />, title: music.track, detail: 'Playing now', open: () => onNavigate('Together', { mode: 'song' }) });
  }
  if (items.length === 0) return null;

  return (
    <View style={styles.list}>
      {items.slice(0, 3).map((item) => (
        <PressableScale key={item.key} onPress={item.open} scaleTo={0.98} accessibilityLabel={`${item.title}, ${item.detail}`} style={styles.row}>
          <View style={styles.art}>{item.art}</View>
          <View style={styles.flex}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.detail} numberOfLines={1}>
              {item.detail}
            </Text>
          </View>
          <ChevronRight size={18} color={theme.colors.textSecondary} />
        </PressableScale>
      ))}
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  list: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: Radii.lg, paddingVertical: 9, paddingHorizontal: 12, backgroundColor: theme.colors.card, ...Shadows.card },
  art: { width: 46, alignItems: 'center' },
  flex: { flex: 1 },
  title: { ...Typography.h3, color: theme.colors.text },
  detail: { ...Typography.caption, color: theme.colors.textSecondary },
}));
