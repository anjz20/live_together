import { Dices, Flame, Grid3X3, HelpCircle, Scale, Sparkles, Trophy, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getSocket } from '../../services/socket';
import { useTheme } from '../../theme/ThemeProvider';
import { BrandColors, Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

const GAMES = [
  { id: 'tic_tac_toe', title: 'Tic Tac Toe', desc: 'Hearts vs. stars', icon: Grid3X3, bg: '#FCEAF2', color: '#E65D8E' },
  { id: 'truth_or_dare', title: 'Truth or Dare', desc: 'Playful & deep prompts', icon: Flame, bg: '#F2EAFF', color: '#7B3FE4' },
  { id: 'would_you_rather', title: 'Would You Rather', desc: 'Compare choices live', icon: Scale, bg: '#F2EAFF', color: '#7B3FE4' },
  { id: 'couple_quiz', title: 'Couple Quiz', desc: 'Test your compatibility', icon: HelpCircle, bg: '#FCEAF2', color: '#E65D8E' },
  { id: 'who_knows_whom', title: 'Who Knows Better?', desc: "Guess each other's picks", icon: Sparkles, bg: '#F2EAFF', color: '#7B3FE4' },
  { id: 'ludo', title: 'Ludo', desc: 'Classic board race', icon: Dices, bg: '#F2EAFF', color: '#7B3FE4' },
];

const TRUTHS = [
  'What was your first impression of me?',
  'Which moment together made you fall harder?',
  'What is one thing I do that always makes you smile?',
];
const DARES = [
  'Send a 10-second voice note saying why you miss me.',
  'Share your favorite selfie of us in Chat right now.',
  'Plan our next virtual date night for this weekend.',
];
const WYR_PROMPTS = [
  ['Cozy movie night in', 'Midnight drive with music'],
  ['Sunrise coffee together', 'Sunset beach walk'],
  ['Cook dinner together', 'Order favorite takeout'],
];
const QUIZ_QUESTIONS = [
  { q: 'What is our go-to comfort food?', options: ['Pizza', 'Ramen', 'Ice Cream'] },
  { q: 'Ideal weekend together?', options: ['Road trip', 'Movie marathon', 'Cooking'] },
];

export const GamesHubScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const [activeGame, setActiveGame] = useState<string | null>(null);

  // Tic Tac Toe
  const [tttSessionId, setTttSessionId] = useState<string | null>(null);
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [tttWinner, setTttWinner] = useState<string | null>(null);
  const [tttDraw, setTttDraw] = useState(false);

  // Truth or Dare
  const [promptText, setPromptText] = useState<string>('Tap Truth or Dare to draw a card!');

  // Would You Rather
  const [wyrIndex, setWyrIndex] = useState(0);
  const [wyrChoice, setWyrChoice] = useState<string | null>(null);

  // Quiz / Who Knows Better
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);

  // Ludo
  const [dice, setDice] = useState(6);
  const [ludoSteps, setLudoSteps] = useState({ me: 0, partner: 0 });

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onGameState = (session: any) => {
      if (session?.gameType !== 'tic_tac_toe') return;
      setTttSessionId(session._id);
      const s = session.state || {};
      if (Array.isArray(s.board)) setBoard(s.board);
      if (s.turnSymbol) setTurn(s.turnSymbol);
      setTttWinner(s.winner || null);
      setTttDraw(Boolean(s.isDraw));
    };
    const onGameError = (err: { message?: string }) => {
      if (err?.message) Alert.alert('Game', err.message);
    };

    const onPrompt = (data: { text: string }) => setPromptText(data.text);
    const onDice = (data: { roll: number }) => {
      setDice(data.roll);
      setLudoSteps((prev) => ({ ...prev, partner: Math.min(20, prev.partner + data.roll) }));
    };

    socket.on('game:state', onGameState);
    socket.on('game:error', onGameError);
    socket.on('game:prompt', onPrompt);
    socket.on('game:dice', onDice);
    return () => {
      socket.off('game:state', onGameState);
      socket.off('game:error', onGameError);
      socket.off('game:prompt', onPrompt);
      socket.off('game:dice', onDice);
    };
  }, []);

  const openGame = (id: string) => {
    const routes: Record<string, string> = {
      tic_tac_toe: 'TicTacToe',
      truth_or_dare: 'TruthOrDare',
      would_you_rather: 'WouldYouRather',
      couple_quiz: 'CoupleQuiz',
      who_knows_whom: 'CoupleQuiz',
      ludo: 'Ludo',
    };
    if (routes[id]) {
      navigation.navigate(routes[id]);
    }
  };

  const playCell = (idx: number) => {
    if (board[idx] || tttWinner || tttDraw || !tttSessionId) return;
    getSocket()?.emit('game:ttt:move', { sessionId: tttSessionId, index: idx });
  };

  const resetBoard = () => {
    if (tttSessionId) getSocket()?.emit('game:rematch', { sessionId: tttSessionId });
  };

  const drawPrompt = (type: 'truth' | 'dare') => {
    const list = type === 'truth' ? TRUTHS : DARES;
    const text = list[Math.floor(Math.random() * list.length)];
    setPromptText(text);
    getSocket()?.emit('game:prompt', { text });
  };

  const rollDice = () => {
    const roll = Math.floor(Math.random() * 6) + 1;
    setDice(roll);
    setLudoSteps((prev) => ({ ...prev, me: Math.min(20, prev.me + roll) }));
    getSocket()?.emit('game:dice', { roll });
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
            <Text style={styles.scoreText}>Live</Text>
          </View>
        </View>

        {activeGame && (
          <View style={[styles.boardCard, Shadows.card]}>
            <View style={styles.activeHeader}>
              <Text style={[styles.gameHeader, { color: '#7B3FE4' }]}>
                {GAMES.find((g) => g.id === activeGame)?.title}
              </Text>
              <TouchableOpacity onPress={() => setActiveGame(null)}>
                <X size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {activeGame === 'tic_tac_toe' && (
              <>
                <Text style={[styles.turnText, { color: theme.colors.textSecondary }]}>
                  {tttWinner ? `Winner: ${tttWinner} 🎉` : tttDraw ? "It's a draw!" : `Turn: ${turn}`}
                </Text>
                <View style={styles.grid}>
                  {board.map((cell, i) => (
                    <TouchableOpacity key={i} onPress={() => playCell(i)} style={[styles.cell, { borderColor: theme.colors.border }]}>
                      <Text style={[styles.cellText, { color: cell === 'X' ? '#7B3FE4' : '#E65D8E' }]}>{cell || ''}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity onPress={resetBoard} style={styles.resetBtn}>
                  <Text style={{ color: '#7B3FE4', fontWeight: '700' }}>Reset Board</Text>
                </TouchableOpacity>
              </>
            )}

            {activeGame === 'truth_or_dare' && (
              <View style={styles.gameBody}>
                <Text style={[styles.promptBox, { color: theme.colors.text }]}>{promptText}</Text>
                <View style={styles.rowBtns}>
                  <TouchableOpacity style={[styles.choiceBtn, { backgroundColor: '#F2EAFF' }]} onPress={() => drawPrompt('truth')}>
                    <Text style={{ color: '#7B3FE4', fontWeight: '700' }}>Truth</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.choiceBtn, { backgroundColor: '#FCEAF2' }]} onPress={() => drawPrompt('dare')}>
                    <Text style={{ color: '#E65D8E', fontWeight: '700' }}>Dare</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {activeGame === 'would_you_rather' && (
              <View style={styles.gameBody}>
                {WYR_PROMPTS[wyrIndex].map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.optionCard, wyrChoice === opt && styles.optionSelected]}
                    onPress={() => setWyrChoice(opt)}
                  >
                    <Text style={{ color: theme.colors.text, fontWeight: '600' }}>{opt}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  onPress={() => {
                    setWyrChoice(null);
                    setWyrIndex((wyrIndex + 1) % WYR_PROMPTS.length);
                  }}
                >
                  <Text style={{ color: '#7B3FE4', fontWeight: '700', marginTop: 6 }}>Next Question →</Text>
                </TouchableOpacity>
              </View>
            )}

            {(activeGame === 'couple_quiz' || activeGame === 'who_knows_whom') && (
              <View style={styles.gameBody}>
                <Text style={[styles.promptBox, { color: theme.colors.text }]}>{QUIZ_QUESTIONS[quizIdx].q}</Text>
                {QUIZ_QUESTIONS[quizIdx].options.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={styles.optionCard}
                    onPress={() => {
                      setQuizScore((s) => s + 1);
                      setQuizIdx((quizIdx + 1) % QUIZ_QUESTIONS.length);
                    }}
                  >
                    <Text style={{ color: theme.colors.text, fontWeight: '600' }}>{opt}</Text>
                  </TouchableOpacity>
                ))}
                <Text style={{ color: '#7B3FE4', fontWeight: '700' }}>Score: {quizScore}</Text>
              </View>
            )}

            {activeGame === 'ludo' && (
              <View style={styles.gameBody}>
                <Text style={[styles.promptBox, { color: theme.colors.text }]}>
                  You: {ludoSteps.me}/20  •  Partner: {ludoSteps.partner}/20
                </Text>
                <TouchableOpacity style={[styles.choiceBtn, { backgroundColor: '#7B3FE4', paddingHorizontal: 28 }]} onPress={rollDice}>
                  <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Roll Dice (Last: {dice})</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        <View style={styles.cardsGrid}>
          {GAMES.map((g) => {
            const Icon = g.icon;
            const isSelected = activeGame === g.id;
            return (
              <View key={g.id} style={[styles.card, Shadows.card]}>
                <View style={[styles.iconBox, { backgroundColor: g.bg }]}>
                  <Icon color={g.color} size={22} />
                </View>
                <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{g.title}</Text>
                <Text style={[styles.cardDesc, { color: theme.colors.textSecondary }]}>{g.desc}</Text>

                <TouchableOpacity onPress={() => openGame(g.id)} style={{ width: '100%', marginTop: 'auto' }}>
                  {isSelected ? (
                    <LinearGradient
                      colors={[BrandColors.deepPurple, BrandColors.primaryRose]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.playBtn}
                    >
                      <Text style={styles.playBtnTextActive}>Playing</Text>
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
  boardCard: { backgroundColor: '#FFFFFF', borderRadius: Radii.xl, padding: Spacing.md, alignItems: 'center', gap: 10 },
  activeHeader: { flexDirection: 'row', width: '100%', justifyContent: 'space-between', alignItems: 'center' },
  gameHeader: { ...Typography.h3, fontSize: 17, fontWeight: '700' },
  turnText: { fontSize: 13, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: 210 },
  cell: { width: 70, height: 70, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cellText: { fontSize: 28, fontWeight: '800' },
  resetBtn: { marginTop: 6 },
  gameBody: { width: '100%', alignItems: 'center', gap: 10, paddingVertical: 6 },
  promptBox: { fontSize: 15, fontWeight: '600', textAlign: 'center', lineHeight: 22 },
  rowBtns: { flexDirection: 'row', gap: 12 },
  choiceBtn: { paddingHorizontal: 22, paddingVertical: 10, borderRadius: Radii.pill },
  optionCard: { width: '100%', padding: 12, borderRadius: Radii.md, backgroundColor: '#F7F2FA', alignItems: 'center' },
  optionSelected: { borderWidth: 1.5, borderColor: '#7B3FE4', backgroundColor: '#F2EAFF' },
});
