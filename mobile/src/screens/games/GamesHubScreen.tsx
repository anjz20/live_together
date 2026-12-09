import { Dices, Flame, Grid3X3, HeartHandshake, HelpCircle, Sparkles } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Spacing, Typography } from '../../theme/tokens';

const GAMES = [
  { id: 'tic_tac_toe', title: 'Tic Tac Toe', desc: 'Classic 3x3 real-time duel', icon: Grid3X3 },
  { id: 'truth_or_dare', title: 'Truth or Dare', desc: 'Romantic & fun prompts', icon: Flame },
  { id: 'would_you_rather', title: 'Would You Rather?', desc: 'Reveal answers together', icon: Sparkles },
  { id: 'couple_quiz', title: 'Couple Quiz', desc: 'Test how well you know each other', icon: HelpCircle },
  { id: 'who_knows_whom', title: 'Who Knows Whom Better?', desc: 'Personalized scoreboard', icon: HeartHandshake },
  { id: 'ludo', title: 'Ludo', desc: 'Roll dice & race home', icon: Dices },
];

export const GamesHubScreen: React.FC = () => {
  const { theme } = useTheme();
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');

  const playCell = (idx: number) => {
    if (board[idx]) return;
    const next = [...board];
    next[idx] = turn;
    setBoard(next);
    setTurn(turn === 'X' ? 'O' : 'X');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Play Together</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Real-time multiplayer games for two
        </Text>

        {activeGame === 'tic_tac_toe' && (
          <View style={[styles.boardCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.gameHeader, { color: theme.colors.primary }]}>Tic Tac Toe — Turn: {turn}</Text>
            <View style={styles.grid}>
              {board.map((cell, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => playCell(i)}
                  style={[styles.cell, { borderColor: theme.colors.border }]}
                >
                  <Text style={[styles.cellText, { color: theme.colors.text }]}>{cell || ''}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity onPress={() => setBoard(Array(9).fill(null))} style={styles.resetBtn}>
              <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Reset Board</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.list}>
          {GAMES.map((g) => {
            const Icon = g.icon;
            return (
              <TouchableOpacity
                key={g.id}
                onPress={() => setActiveGame(g.id)}
                style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
              >
                <View style={[styles.iconBox, { backgroundColor: theme.colors.blush }]}>
                  <Icon color={theme.colors.deepPurple} size={24} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{g.title}</Text>
                  <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>{g.desc}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, gap: Spacing.md },
  title: { ...Typography.h1 },
  subtitle: { ...Typography.body },
  list: { gap: 12 },
  card: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderRadius: Radii.lg, borderWidth: 1, gap: 14 },
  iconBox: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { ...Typography.h3 },
  boardCard: { padding: Spacing.md, borderRadius: Radii.lg, borderWidth: 1, alignItems: 'center', gap: 12 },
  gameHeader: { ...Typography.h3 },
  grid: { width: 210, flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: 70, height: 70, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cellText: { fontSize: 28, fontWeight: '800' },
  resetBtn: { padding: 8 },
});
