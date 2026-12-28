import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { GameArt } from '../../components/games/art/GameArt';
import { GAME_SECTIONS, GAMES } from '../../components/games/gameCatalog';
import { GameCard } from '../../components/games/GameCard';
import { useGameStatuses } from '../../components/games/gameStatus';
import { LiveCoupleStatus } from '../../components/live/LiveCoupleStatus';
import { PressableScale } from '../../components/ui/PressableScale';
import { Screen } from '../../components/ui/Screen';
import { SectionTitle, TabHeader } from '../../components/ui/ScreenHeader';
import { useCouple } from '../../hooks/useCouple';
import { useLayout } from '../../hooks/useLayout';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { GameType } from '../../types/realtime';

const GAP = 12;

/** Only a way in. Every game lives on its own screen, and the server says what is going on in each. */
export const GamesHubScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { contentWidth, gutter } = useLayout();
  const { live } = useCouple();
  const statusOf = useGameStatuses();
  const half = (contentWidth - GAP) / 2;
  const deck = Math.min(contentWidth * 0.52, 210);

  const card = (type: GameType, layout: 'wide' | 'tall', width: number, flipped = false) => (
    <GameCard
      key={type}
      game={GAMES[type]}
      status={statusOf(type)}
      layout={layout}
      width={width}
      flipped={flipped}
      onPlay={() => navigation.navigate(GAMES[type].route)}
    />
  );
  const [board, heart, quick] = GAME_SECTIONS;
  const waiting = live?.games.filter((game) => statusOf(game.gameType)?.urgent) ?? [];

  return (
    <Screen tabbed header={<TabHeader title="Play together" subtitle="Ten little worlds, live on both phones" />}>
      <LiveCoupleStatus variant="strip" />

      {waiting.length > 0 && (
        <View style={styles.waiting}>
          {waiting.map((game) => {
            const info = GAMES[game.gameType];
            return (
              <PressableScale key={game.sessionId} style={styles.waitingRow} scaleTo={0.98} accessibilityLabel={`${info.title}, ${statusOf(game.gameType)?.label}`} onPress={() => navigation.navigate(info.route)}>
                <GameArt type={game.gameType} width={46} />
                <View style={styles.flex}>
                  <Text style={styles.waitingTitle}>{info.title}</Text>
                  <Text style={styles.waitingText}>{statusOf(game.gameType)?.label}</Text>
                </View>
                <Text style={[styles.waitingAction, { color: theme.colors.roseInk }]}>{statusOf(game.gameType)?.action}</Text>
              </PressableScale>
            );
          })}
        </View>
      )}

      <SectionTitle title={board.title} />
      <View style={styles.stack}>
        {card(board.games[0], 'wide', contentWidth)}
        <View style={styles.row}>
          {card(board.games[1], 'tall', half)}
          {card(board.games[2], 'tall', half)}
        </View>
        {card(board.games[3], 'wide', contentWidth, true)}
      </View>

      <SectionTitle title={heart.title} />
      {/* A hand of cards that runs off the edge, so it reads as a deck and not another grid. */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={[styles.deck, { paddingHorizontal: gutter }]}>
        {heart.games.map((type) => card(type, 'tall', deck))}
      </ScrollView>

      <SectionTitle title={quick.title} />
      <View style={styles.row}>
        {quick.games.map((type) => card(type, 'tall', half))}
      </View>
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  stack: { gap: GAP },
  row: { flexDirection: 'row', gap: GAP },
  deck: { gap: GAP },
  waiting: { borderRadius: Radii.lg, backgroundColor: theme.colors.card, paddingHorizontal: 14, paddingVertical: 6 },
  waitingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  waitingTitle: { ...Typography.h3, color: theme.colors.text },
  waitingText: { ...Typography.caption, color: theme.colors.textSecondary },
  waitingAction: { ...Typography.label, fontWeight: '700' },
}));
