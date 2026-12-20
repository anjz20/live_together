import { Dices, Flame, Grid3X3, HelpCircle, Scale, Sparkles, Trophy } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getSocket } from '../../services/socket';
import { useTheme } from '../../theme/ThemeProvider';
import { BrandColors, Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

const GAMES = [
  { id: 'tic_tac_toe', title: 'Tic Tac Toe', desc: 'Hearts vs. stars', icon: Grid3X3, bg: '#FCEAF2', color: '#E65D8E', featured: true },
  { id: 'truth_or_dare', title: 'Truth or Dare', desc: 'Playful & deep prompts', icon: Flame, bg: '#F2EAFF', color: '#7B3FE4', featured: false },
  { id: 'would_you_rather', title: 'Would You Rather', desc: 'Compare choices live', icon: Scale, bg: '#F2EAFF', color: '#7B3FE4', featured: false },
  { id: 'couple_quiz', title: 'Couple Quiz', desc: 'Test your compatibility', icon: HelpCircle, bg: '#FCEAF2', color: '#E65D8E', featured: false },
  { id: 'who_knows_whom', title: 'Who Knows Better?', desc: "Guess each other's picks", icon: Sparkles, bg: '#F2EAFF', color: '#7B3FE4', featured: false },
  { id: 'ludo', title: 'Ludo', desc: 'Classic board race', icon: Dices, bg: '#F2EAFF', color: '#7B3FE4', featured: false },
];

export const GamesHubScreen: React.FC = () => {
  const { theme } = useTheme();
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onMove = (data: { index: number; symbol: 'X' | 'O' }) => {
      setBoard((prev) => {
        if (prev[data.index]) return prev;
        const next = [...prev];
        next[data.index] = data.symbol;
        return next;
      });
      setTurn(data.symbol === 'X' ? 'O' : 'X');
    };

    const onReset = () => {
      setBoard(Array(9).fill(null));
      setTurn('X');
    };

    socket.on('game:move', onMove);
    socket.on('game:reset', onReset);
    return () => {
      socket.off('game:move', onMove);
      socket.off('game:reset', onReset);
    };
  }, []);

  const playCell = (idx: number) => {
    if (board[idx]) return;
    const next = [...board];
    next[idx] = turn;
    setBoard(next);
    getSocket()?.emit('game:move', { gameId: 'tic_tac_toe', index: idx, symbol: turn });
    setTurn(turn === 'X' ? 'O' : 'X');
  };

  const resetBoard = () => {
    setBoard(Array(9).fill(null));
    setTurn('X');
    getSocket()?.emit('game:reset', { gameId: 'tic_tac_toe' });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: theme.colors.text }]}>Play together</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              6 mini-games synced live for two
            </Text>
          </View>
          <View style={styles.scorePill}>
            <Trophy size={14} color="#7B3FE4" />
            <Text style={styles.scoreText}>14–12</Text>
          </View>
        </View>

        {activeGame === 'tic_tac_toe' && (
          <View style={[styles.boardCard, Shadows.card]}>
            <Text style={[styles.gameHeader, { color: '#7B3FE4' }]}>Tic Tac Toe — Turn: {turn}</Text>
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
            <TouchableOpacity onPress={resetBoard} style={styles.resetBtn}>
              <Text style={{ color: '#7B3FE4', fontWeight: '700' }}>Reset Board</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.cardsGrid}>
          {GAMES.map((g) => {
            const Icon = g.icon;
            const isSelected = activeGame === g.id || (activeGame === null && g.featured);
            return (
              <View key={g.id} style={[styles.card, Shadows.card]}>
                <View style={[styles.iconBox, { backgroundColor: g.bg }]}>
                  <Icon color={g.color} size={22} />
                </View>
                <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{g.title}</Text>
                <Text style={[styles.cardDesc, { color: theme.colors.textSecondary }]}>{g.desc}</Text>

                <TouchableOpacity onPress={() => setActiveGame(g.id)} style={{ width: '100%', marginTop: 'auto' }}>
                  {isSelected ? (
                    <LinearGradient
                      colors={[BrandColors.deepPurple, BrandColors.primaryRose]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.playBtn}
                    >
                      <Text style={styles.playBtnTextActive}>Play together</Text>
                    </LinearGradient>
                  ) : (
                    <View style={[styles.playBtn, styles.playBtnSoft]}>
                      <Text style={styles.playBtnTextSoft}>Play together</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, paddingBottom: 110, gap: Spacing.md },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { ...Typography.h1, fontSize: 26, fontWeight: '800' },
  subtitle: { ...Typography.body, fontSize: 13, marginTop: 2 },
  scorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F2EAFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  scoreText: { color: '#7B3FE4', fontWeight: '700', fontSize: 13 },
  cardsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  card: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.xl,
    padding: 16,
    minHeight: 190,
    gap: 8,
  },
  iconBox: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  cardTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  cardDesc: { ...Typography.caption, fontSize: 12, lineHeight: 17, marginBottom: 8 },
  playBtn: { borderRadius: Radii.pill, paddingVertical: 10, alignItems: 'center' },
  playBtnSoft: { backgroundColor: '#EAD9FF' },
  playBtnTextActive: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  playBtnTextSoft: { color: '#38263D', fontWeight: '700', fontSize: 13 },
  boardCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: Spacing.md, alignItems: 'center' },
  gameHeader: { ...Typography.h3, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: 210 },
  cell: { width: 70, height: 70, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cellText: { fontSize: 28, fontWeight: '800' },
  resetBtn: { marginTop: 12 },
});
