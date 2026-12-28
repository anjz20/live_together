import { Eraser, Send } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { DrawingCanvas } from '../../components/games/boards/DrawingCanvas';
import { GameButton } from '../../components/games/GameButton';
import { GameProgress } from '../../components/games/GameProgress';
import { GameShell } from '../../components/games/GameShell';
import { IconButton } from '../../components/ui/IconButton';
import { PressableScale } from '../../components/ui/PressableScale';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { useGameSession } from '../../hooks/useGameSession';
import { useLayout } from '../../hooks/useLayout';
import { haptic } from '../../services/haptics';
import { notify, request } from '../../services/socket';
import { toast } from '../../services/toast';
import { receiveStroke } from '../../store/gamesSlice';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';
import { Stroke } from '../../types/realtime';

interface State {
  round: number;
  totalRounds: number;
  drawerId: string;
  phase: 'choosing' | 'drawing' | 'reveal';
  choices: string[];
  word: string | null;
  wordHint: string | null;
  canvasId: string;
  guesses: { id: number; text: string; close: boolean; correct: boolean }[];
  result: { guessed: boolean; word: string; guesserPoints: number; drawerPoints: number } | null;
}

const INKS = [
  { name: 'Plum', color: '#4a2a5e' }, { name: 'Rose', color: '#ec5f98' }, { name: 'Violet', color: '#8b4fe0' }, { name: 'Sky', color: '#3f9fdc' },
  { name: 'Leaf', color: '#4fae6b' }, { name: 'Sun', color: '#f5a930' }, { name: 'Cocoa', color: '#9a6240' },
];
const RUBBER = '#ffffff';
const WIDTHS = [0.012, 0.026, 0.052];

export const DrawAndGuessScreen: React.FC = () => {
  const { theme } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const { boardSize } = useLayout();
  const game = useGameSession<State>('draw_guess');
  const { state, session, me, partner, sending } = game;
  const [ink, setInk] = useState(INKS[0].color);
  const [width, setWidth] = useState(WIDTHS[1]);
  const [guess, setGuess] = useState('');
  const live = useAppSelector((s) => s.games.liveStroke);

  const sessionId = session?._id;
  const drawing = state?.phase === 'drawing';
  const iDraw = state?.drawerId === me.id;
  const size = Math.min(boardSize(iDraw ? 400 : 430), 480);

  useEffect(() => setGuess(''), [state?.round]);
  useEffect(() => {
    if (state?.phase === 'reveal') haptic(state.result?.guessed ? 'success' : 'heartbeat');
  }, [state?.phase, state?.result?.guessed]);

  const onStroke = useCallback(
    async (stroke: Stroke, done: boolean) => {
      if (!sessionId) return;
      if (!done) return notify('game:draw', { sessionId, stroke, done });
      dispatch(receiveStroke({ sessionId, stroke, done }));
      const ack = await request('game:draw', { sessionId, stroke, done });
      if (!ack.success) toast('That line did not reach your partner', 'error');
    },
    [dispatch, sessionId],
  );

  const sendGuess = () => {
    const text = guess.trim();
    if (!text) return;
    setGuess('');
    game.play({ type: 'guess', text });
  };

  const lastGuess = state?.guesses[state.guesses.length - 1];
  const prompt = !state
    ? ''
    : state.phase === 'choosing'
      ? iDraw
        ? 'Pick something to draw'
        : `${partner.name} is choosing a word`
      : state.phase === 'reveal'
        ? state.result?.guessed
          ? `It was ${state.result.word}!`
          : `Time's up. It was ${state.result?.word}.`
        : iDraw
          ? `Draw: ${state.word}`
          : 'What is it?';

  const footer =
    !state || session?.status !== 'active' ? null : state.phase === 'reveal' ? (
      <GameButton title={state.round >= state.totalRounds ? 'See the result' : 'Next drawing'} loading={sending} onPress={() => game.play({ type: 'next', round: state.round })} />
    ) : drawing && iDraw ? (
      <View style={styles.tools}>
        <View style={styles.inks}>
          {INKS.map(({ name, color }) => (
            <PressableScale key={color} accessibilityLabel={`${name} ink`} accessibilityState={{ selected: ink === color }} onPress={() => setInk(color)} style={[styles.ink, { borderColor: ink === color ? color : 'transparent' }]}>
              <View style={[styles.blob, { backgroundColor: color }]} />
            </PressableScale>
          ))}
          <PressableScale accessibilityLabel="Rubber" accessibilityState={{ selected: ink === RUBBER }} onPress={() => setInk(RUBBER)} style={[styles.ink, { borderColor: ink === RUBBER ? theme.colors.accent : 'transparent' }]}>
            <Eraser size={20} color={theme.colors.text} />
          </PressableScale>
        </View>
        <View style={styles.widths}>
          {WIDTHS.map((value, index) => (
            <PressableScale key={value} accessibilityLabel={['Thin', 'Medium', 'Thick'][index]} accessibilityState={{ selected: width === value }} onPress={() => setWidth(value)} style={[styles.width, width === value && styles.widthOn]}>
              <View style={{ width: 24, height: 4 + index * 5, borderRadius: 8, backgroundColor: ink === RUBBER ? theme.colors.textSecondary : ink }} />
            </PressableScale>
          ))}
          <PressableScale accessibilityLabel="Clear the page" onPress={() => game.play({ type: 'clear' })} style={styles.clear}>
            <Text style={styles.clearText}>Clear page</Text>
          </PressableScale>
        </View>
      </View>
    ) : drawing ? (
      <View style={styles.guessRow}>
        <TextInput
          value={guess}
          onChangeText={setGuess}
          onSubmitEditing={sendGuess}
          submitBehavior="submit"
          placeholder="Type your guess"
          placeholderTextColor={theme.colors.textSecondary}
          accessibilityLabel="Your guess"
          maxLength={40}
          autoCapitalize="none"
          returnKeyType="send"
          style={styles.guess}
        />
        <IconButton label="Send guess" size={50} onPress={sendGuess}>
          <Send size={20} color={theme.colors.roseInk} />
        </IconButton>
      </View>
    ) : null;

  return (
    <GameShell
      type="draw_guess"
      game={game}
      subtitle={state ? `Round ${state.round} of ${state.totalRounds}` : undefined}
      prompt={prompt}
      badges={{ me: iDraw ? 'drawing' : 'guessing', partner: iDraw ? 'guessing' : 'drawing' }}
      mine={game.isMyMove || Boolean(drawing && iDraw)}
      scroll={false}
      footer={footer}
    >
      {state && (
        <View style={styles.stage}>
          <GameProgress round={state.round - (state.phase === 'reveal' ? 0 : 1)} total={state.totalRounds} />
          {state.phase === 'choosing' ? (
            iDraw ? (
              <View style={styles.choices}>
                {state.choices.map((word, index) => (
                  <Animated.View key={word} entering={FadeInDown.delay(index * 80)}>
                    <PressableScale accessibilityLabel={`Draw ${word}`} onPress={() => game.play({ type: 'choose', index })} style={styles.choice}>
                      <Text style={styles.choiceText}>{word}</Text>
                    </PressableScale>
                  </Animated.View>
                ))}
              </View>
            ) : (
              <View style={[styles.frame, styles.blank, { width: size, height: size }]}>
                <Text style={styles.blankText}>A fresh page. Get ready to guess.</Text>
              </View>
            )
          ) : (
            <View style={styles.frame}>
              <DrawingCanvas
                size={size}
                canvasId={state.canvasId}
                strokes={session?.canvas ?? []}
                live={live}
                canDraw={Boolean(iDraw && drawing && game.connected)}
                color={ink}
                width={ink === RUBBER ? Math.max(width, 0.05) : width}
                onStroke={onStroke}
              />
              {drawing && !iDraw && state.wordHint && (
                <View style={styles.hint} accessibilityLabel={`${state.wordHint.replace(/ /g, '').length} letters`}>
                  <Text style={styles.hintText}>{state.wordHint.split('').join(' ')}</Text>
                </View>
              )}
              {state.result?.guessed && (
                <Animated.View entering={ZoomIn.springify()} style={styles.points}>
                  <Text style={styles.pointsText}>+{iDraw ? state.result.drawerPoints : state.result.guesserPoints}</Text>
                </Animated.View>
              )}
            </View>
          )}
          {drawing && (
            <View style={styles.log} accessibilityLiveRegion="polite">
              {lastGuess ? (
                <Animated.Text key={lastGuess.id} entering={FadeInUp.duration(180)} style={[styles.logText, lastGuess.close && styles.close]} numberOfLines={1}>
                  {iDraw ? `${partner.name}: ` : 'You: '}
                  {lastGuess.text}
                  {lastGuess.close ? '  so close!' : ''}
                </Animated.Text>
              ) : (
                <Text style={styles.logText}>{iDraw ? `${partner.name}'s guesses show up here` : 'Guess as often as you like'}</Text>
              )}
            </View>
          )}
        </View>
      )}
    </GameShell>
  );
};

const useStyles = createStyles((theme) => ({
  stage: { flex: 1, gap: 14, justifyContent: 'center' },
  frame: { alignSelf: 'center', borderRadius: 22, ...Shadows.soft, backgroundColor: '#FFFFFF' },
  blank: { alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.card },
  blankText: { ...Typography.body, color: theme.colors.textSecondary },
  choices: { gap: 12 },
  choice: { paddingVertical: 22, borderRadius: Radii.lg, alignItems: 'center', backgroundColor: theme.colors.card, ...Shadows.card },
  choiceText: { ...Typography.h2, color: theme.colors.text, textTransform: 'capitalize' },
  hint: { position: 'absolute', bottom: 10, alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 4, borderRadius: Radii.pill, backgroundColor: 'rgba(74,42,94,0.08)' },
  hintText: { fontSize: 18, lineHeight: 24, fontWeight: '800', color: '#4A2A5E' },
  points: { position: 'absolute', top: 14, right: 14, paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radii.pill, backgroundColor: theme.colors.primary },
  pointsText: { ...Typography.h3, color: '#FFFFFF' },
  log: { alignSelf: 'center', maxWidth: '100%', minHeight: 24 },
  logText: { ...Typography.label, color: theme.colors.textSecondary },
  close: { color: theme.colors.roseInk },
  tools: { gap: 10 },
  inks: { flexDirection: 'row', justifyContent: 'space-between' },
  ink: { width: 40, height: 40, borderRadius: 20, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  blob: { width: 28, height: 28, borderRadius: 14 },
  widths: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  width: { width: 50, height: 44, borderRadius: Radii.md, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.glass },
  widthOn: { backgroundColor: theme.colors.violetTint },
  clear: { marginLeft: 'auto', height: 44, paddingHorizontal: 16, justifyContent: 'center', borderRadius: Radii.pill, backgroundColor: theme.colors.glass },
  clearText: { ...Typography.label, color: theme.colors.text },
  guessRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  guess: { flex: 1, height: 50, borderRadius: Radii.pill, paddingHorizontal: 20, fontSize: 16, color: theme.colors.text, backgroundColor: theme.colors.card, borderWidth: 1.5, borderColor: theme.colors.border },
}));
