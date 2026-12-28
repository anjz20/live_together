import { Flame, KeyRound, RefreshCw } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeIn, FadeInUp, interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { GameButton } from '../../components/games/GameButton';
import { GameProgress } from '../../components/games/GameProgress';
import { GameShell } from '../../components/games/GameShell';
import { CustomInput } from '../../components/ui/CustomInput';
import { PressableScale } from '../../components/ui/PressableScale';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { useGameSession } from '../../hooks/useGameSession';
import { useLayout } from '../../hooks/useLayout';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';

const CATEGORIES = ['romantic', 'funny', 'personal'] as const;
type Category = (typeof CATEGORIES)[number];
type Kind = 'truth' | 'dare';
interface State {
  round: number;
  totalRounds: number;
  turnUserId: string;
  phase: 'choose' | 'answer' | 'react';
  category: Category | null;
  kind: Kind | null;
  prompt: string | null;
  response: string | null;
  skipsLeft: Record<string, number>;
  lastTurn: { userId: string; kind: Kind; prompt: string; response: string | null; reaction: string } | null;
}

const LABELS: Record<Category, string> = { romantic: 'Romantic', funny: 'Funny', personal: 'Personal' };
const REACTIONS = [
  { id: 'love', emoji: '❤️', label: 'Loved it' },
  { id: 'laugh', emoji: '😂', label: 'So funny' },
  { id: 'wow', emoji: '😮', label: 'No way' },
];
const FACE: Record<Kind, { colors: [string, string]; Icon: typeof Flame; title: string }> = {
  truth: { colors: ['#A87BF2', '#7B45D6'], Icon: KeyRound, title: 'Truth' },
  dare: { colors: ['#F47CA6', '#D9466F'], Icon: Flame, title: 'Dare' },
};

/** The drawn card turns over when a new prompt arrives. */
const PromptCard: React.FC<{ kind: Kind; category: Category; prompt: string }> = ({ kind, category, prompt }) => {
  const styles = useStyles();
  const { colors, Icon, title } = FACE[kind];
  const turn = useSharedValue(0);
  useEffect(() => {
    turn.value = 0;
    turn.value = withSpring(1, { damping: 15, stiffness: 90 });
  }, [prompt, turn]);
  const animated = useAnimatedStyle(() => ({
    opacity: turn.value < 0.15 ? 0 : 1,
    transform: [{ perspective: 900 }, { rotateY: `${interpolate(turn.value, [0, 1], [-85, 0])}deg` }],
  }));
  return (
    <Animated.View style={[styles.cardShadow, animated]}>
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.promptCard}>
        <View style={styles.cardHead}>
          <Icon size={18} color="#FFFFFF" />
          <Text style={styles.cardKind}>
            {title} · {LABELS[category]}
          </Text>
        </View>
        <Text style={styles.prompt}>{prompt}</Text>
      </LinearGradient>
    </Animated.View>
  );
};

export const TruthOrDareScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { contentWidth } = useLayout();
  const game = useGameSession<State>('truth_or_dare');
  const { state, session, me, partner, sending } = game;
  const [category, setCategory] = useState<Category>('romantic');
  const [answer, setAnswer] = useState('');
  const mine = state?.turnUserId === me.id;
  const active = session?.status === 'active';
  const cardWidth = Math.min((contentWidth - 12) / 2, 220);
  useEffect(() => setAnswer(''), [state?.prompt, state?.phase]);

  const prompt = !state
    ? ''
    : state.phase === 'choose'
      ? mine
        ? 'Your turn. Truth or dare?'
        : `${partner.name} is choosing`
      : state.phase === 'answer'
        ? mine
          ? state.kind === 'truth'
            ? 'Tell the truth'
            : 'Do it, then say how it went'
          : `${partner.name} is on it`
        : mine
          ? `Waiting for ${partner.name}'s reaction`
          : 'How was that?';

  const skips = state?.skipsLeft[me.id] ?? 0;
  const footer = !state || !active ? null : mine && state.phase === 'answer' ? (
    <View style={styles.footer}>
      <GameButton
        title={state.kind === 'truth' ? 'Send my truth' : 'I did it'}
        loading={sending}
        disabled={state.kind === 'truth' && !answer.trim()}
        onPress={() => game.play({ type: 'answer', text: answer.trim() })}
      />
      {skips > 0 && <GameButton title={`Draw another card (${skips} left)`} variant="ghost" onPress={() => game.play({ type: 'skip' })} />}
    </View>
  ) : !mine && state.phase === 'react' ? (
    <View style={styles.footer}>
      <View style={styles.reactions}>
        {REACTIONS.map(({ id, emoji, label }) => (
          <PressableScale key={id} disabled={sending} accessibilityLabel={label} onPress={() => game.play({ type: 'react', reaction: id })} style={styles.reaction}>
            <Text style={styles.emoji}>{emoji}</Text>
            <Text style={styles.reactionText}>{label}</Text>
          </PressableScale>
        ))}
      </View>
      {state.kind === 'dare' && <GameButton title="Not convinced, do it again" variant="ghost" onPress={() => game.play({ type: 'react', reaction: 'again' })} />}
    </View>
  ) : null;

  return (
    <GameShell
      type="truth_or_dare"
      game={game}
      hideScores
      subtitle={state ? `Card ${state.round} of ${state.totalRounds}` : undefined}
      prompt={prompt}
      summary="Ten cards closer than you were an hour ago."
      footer={footer}
    >
      {state && (
        <View style={styles.stage}>
          <GameProgress round={state.round - 1} total={state.totalRounds} />
          {state.phase === 'choose' ? (
            <Animated.View key={`choose-${state.round}`} entering={FadeIn.duration(260)} style={styles.choose}>
              {state.lastTurn && (
                <View style={styles.last}>
                  <Text style={styles.lastText} numberOfLines={3}>
                    {REACTIONS.find((r) => r.id === state.lastTurn?.reaction)?.emoji}{' '}
                    {state.lastTurn.userId === me.id ? 'You' : partner.name}
                    {state.lastTurn.response ? `: “${state.lastTurn.response}”` : ' took the dare'}
                  </Text>
                </View>
              )}
              {mine && <SegmentedControl options={CATEGORIES} value={category} onChange={setCategory} labels={LABELS} />}
              <View style={styles.pair}>
                {(['truth', 'dare'] as const).map((kind, index) => {
                  const { colors, Icon, title } = FACE[kind];
                  return (
                    <PressableScale
                      key={kind}
                      disabled={!mine || !active || sending}
                      accessibilityLabel={title}
                      onPress={() => game.play({ type: 'choose', category, kind })}
                      style={[styles.pick, { width: cardWidth, height: cardWidth * 1.42, transform: [{ rotate: index === 0 ? '-4deg' : '4deg' }] }, !mine && styles.resting]}
                    >
                      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.pickFace}>
                        <View style={styles.pickBorder}>
                          <Icon size={cardWidth * 0.28} color="#FFFFFF" strokeWidth={1.8} />
                          <Text style={styles.pickText}>{title}</Text>
                        </View>
                      </LinearGradient>
                    </PressableScale>
                  );
                })}
              </View>
            </Animated.View>
          ) : (
            state.kind && state.category && state.prompt && (
              <View style={styles.answer}>
                <PromptCard kind={state.kind} category={state.category} prompt={state.prompt} />
                {state.phase === 'react' && (
                  <Animated.View entering={FadeInUp.duration(260)} style={[styles.response, mine && styles.responseMine]}>
                    <Text style={styles.responseText}>{state.response ?? (mine ? 'You did it.' : `${partner.name} says it's done.`)}</Text>
                  </Animated.View>
                )}
                {state.phase === 'answer' && mine && active && (
                  <CustomInput
                    value={answer}
                    onChangeText={setAnswer}
                    multiline
                    maxLength={500}
                    accessibilityLabel="Your answer"
                    placeholder={state.kind === 'truth' ? 'Only the two of you will see this' : 'Add a note if you like'}
                  />
                )}
                {state.phase === 'answer' && !mine && (
                  <View style={styles.waiting}>
                    <RefreshCw size={15} color={theme.colors.textSecondary} />
                    <Text style={styles.waitingText}>The answer appears here the moment {partner.name} sends it.</Text>
                  </View>
                )}
              </View>
            )
          )}
        </View>
      )}
    </GameShell>
  );
};

const useStyles = createStyles((theme) => ({
  stage: { flex: 1, gap: 20 },
  choose: { flex: 1, gap: 22, justifyContent: 'center' },
  last: { alignSelf: 'center', borderRadius: Radii.lg, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: theme.colors.creamTint },
  lastText: { ...Typography.label, textAlign: 'center', color: theme.colors.text },
  pair: { flexDirection: 'row', justifyContent: 'center', gap: 12, paddingVertical: 10 },
  pick: { borderRadius: Radii.xl, ...Shadows.soft },
  resting: { opacity: 0.6 },
  pickFace: { flex: 1, borderRadius: Radii.xl, padding: 9 },
  pickBorder: { flex: 1, borderRadius: Radii.xl - 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center', gap: 14 },
  pickText: { ...Typography.display, fontSize: 27, lineHeight: 34, color: '#FFFFFF' },
  answer: { flex: 1, gap: 18, justifyContent: 'center' },
  cardShadow: { borderRadius: Radii.xl, ...Shadows.soft },
  promptCard: { borderRadius: Radii.xl, padding: 24, minHeight: 210, gap: 18 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardKind: { ...Typography.label, fontWeight: '700', color: '#FFFFFF' },
  prompt: { ...Typography.display, fontSize: 27, lineHeight: 36, color: '#FFFFFF' },
  response: { alignSelf: 'flex-start', maxWidth: '92%', borderRadius: Radii.lg, borderBottomLeftRadius: 6, padding: 16, backgroundColor: theme.colors.card, ...Shadows.card },
  responseMine: { alignSelf: 'flex-end', borderBottomLeftRadius: Radii.lg, borderBottomRightRadius: 6 },
  responseText: { ...Typography.body, color: theme.colors.text },
  waiting: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  waitingText: { ...Typography.caption, color: theme.colors.textSecondary, flexShrink: 1 },
  footer: { gap: 6 },
  reactions: { flexDirection: 'row', gap: 10 },
  reaction: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 12, borderRadius: Radii.lg, backgroundColor: theme.colors.card, ...Shadows.card },
  emoji: { fontSize: 28, lineHeight: 36 },
  reactionText: { ...Typography.caption, color: theme.colors.textSecondary },
}));
