import { Clock3, UsersRound } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { PressableScale } from '../ui/PressableScale';
import { GameArt } from './art/GameArt';
import { GameInfo } from './gameCatalog';
import { GameCardStatus } from './gameStatus';

interface Props {
  game: GameInfo;
  status: GameCardStatus | null;
  /** `wide` puts the picture beside the words. `tall` stacks them. */
  layout: 'wide' | 'tall';
  width: number;
  /** Mirrors a wide card, so two in a row do not repeat. */
  flipped?: boolean;
  onPlay: () => void;
}

export const GameCard: React.FC<Props> = ({ game, status, layout, width, flipped, onPlay }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const tone = theme.isDark ? 1 : 0;
  const ink = game.ink[tone];
  const wide = layout === 'wide';
  const art = wide ? Math.min(width * 0.36, 150) : Math.min(width * 0.72, 150);
  const label = status?.action ?? 'Play together';

  return (
    <PressableScale
      onPress={onPlay}
      scaleTo={0.98}
      accessibilityLabel={`${game.title}. ${game.tagline}. Two players, about ${game.duration}. ${status ? `${status.label}. ` : ''}${label}`}
      style={[styles.card, { width, backgroundColor: game.surface[tone] }, wide && styles.wide, wide && flipped && styles.flipped]}
    >
      <View style={wide ? undefined : styles.artTall}>
        <GameArt type={game.type} width={art} />
      </View>
      <View style={styles.words}>
        {status && (
          <View style={[styles.status, { backgroundColor: status.urgent ? ink : theme.colors.glass }]}>
            <Text style={[styles.statusText, { color: status.urgent ? game.surface[tone] : ink }]} numberOfLines={1}>
              {status.label}
            </Text>
          </View>
        )}
        <Text style={[wide ? styles.titleWide : styles.title]} numberOfLines={2}>
          {game.title}
        </Text>
        <Text style={styles.tagline} numberOfLines={2}>
          {game.tagline}
        </Text>
        <View style={styles.meta}>
          <UsersRound size={13} color={ink} />
          <Text style={[styles.metaText, { color: ink }]}>2</Text>
          <Clock3 size={13} color={ink} style={styles.clock} />
          <Text style={[styles.metaText, { color: ink }]}>{game.duration}</Text>
        </View>
        <View style={[styles.play, { backgroundColor: ink }]}>
          <Text style={[styles.playText, { color: theme.isDark ? '#2B1638' : '#FFFFFF' }]} numberOfLines={1} adjustsFontSizeToFit>
            {label}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
};

const useStyles = createStyles((theme) => ({
  card: { borderRadius: Radii.xl, padding: 14 },
  wide: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  flipped: { flexDirection: 'row-reverse' },
  artTall: { alignItems: 'center', marginBottom: 6 },
  words: { flex: 1 },
  status: { alignSelf: 'flex-start', maxWidth: '100%', borderRadius: Radii.pill, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 6 },
  statusText: { ...Typography.caption, fontSize: 11, lineHeight: 14, fontWeight: '700' },
  titleWide: { ...Typography.h2, color: theme.colors.text },
  title: { ...Typography.h3, color: theme.colors.text },
  tagline: { ...Typography.caption, color: theme.colors.textSecondary, marginTop: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8, marginBottom: 10 },
  clock: { marginLeft: 8 },
  metaText: { ...Typography.caption, fontWeight: '700' },
  play: { marginTop: 'auto', minHeight: 36, borderRadius: Radii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  playText: { ...Typography.label, fontWeight: '700' },
}));
