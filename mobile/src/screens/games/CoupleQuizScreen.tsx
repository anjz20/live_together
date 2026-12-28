import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { ChoiceFooter, ChoiceGameState, MatchHearts, Pickers } from '../../components/games/boards/ChoiceParts';
import { GameProgress } from '../../components/games/GameProgress';
import { GameShell } from '../../components/games/GameShell';
import { PressableScale } from '../../components/ui/PressableScale';
import { useGameSession } from '../../hooks/useGameSession';
import { createStyles } from '../../theme/createStyles';
import { Radii, Shadows, Typography } from '../../theme/tokens';

export const CoupleQuizScreen: React.FC = () => {
  const styles = useStyles();
  const game = useGameSession<ChoiceGameState>('couple_quiz');
  const { state, partner, isMyMove, sending } = game;
  const revealed = state?.phase === 'revealed';
  const matches = state?.history.filter((round) => round.matched).length ?? 0;

  return (
    <GameShell
      type="couple_quiz"
      game={game}
      hideScores
      subtitle={state ? `${matches} in sync` : undefined}
      prompt={
        revealed ? (state?.matched ? 'You two are in sync' : 'Not this time') : state?.myAnswer != null ? `Waiting for ${partner.name}` : `Pick what you both would say`
      }
      summary={`You gave the same answer ${matches} out of ${state?.totalRounds ?? 8} times.`}
      footer={<ChoiceFooter game={game} verdict={state?.matched ? 'Great minds, one heart.' : state?.partnerAnswer == null || state.myAnswer == null ? 'Someone ran out of time.' : 'Worth talking about tonight.'} />}
    >
      {state && (
        <View style={styles.stage}>
          <GameProgress round={state.round + (revealed ? 1 : 0)} total={state.totalRounds} />
          <Animated.View key={`q${state.round}`} entering={FadeInDown.duration(280)} style={styles.bubble}>
            <Text style={styles.question}>{state.question.text}</Text>
            <View style={styles.tail} />
          </Animated.View>
          <View key={`o${state.round}`} style={styles.options}>
            {state.question.options.map((text, index) => {
              const chosen = state.myAnswer === index;
              const both = Boolean(revealed && state.matched && chosen);
              return (
                <Animated.View key={text} entering={FadeInUp.delay(70 * index).duration(240)}>
                  <PressableScale
                    scaleTo={0.98}
                    disabled={!isMyMove || sending}
                    accessibilityLabel={text}
                    accessibilityState={{ selected: chosen, disabled: !isMyMove }}
                    onPress={() => game.play({ type: 'answer', round: state.round, option: index })}
                    style={[styles.option, chosen && styles.chosen, both && styles.both, revealed && !chosen && state.partnerAnswer !== index && styles.faded]}
                  >
                    <Text style={styles.optionText}>{text}</Text>
                    <Pickers game={game} option={index} />
                  </PressableScale>
                </Animated.View>
              );
            })}
          </View>
          <MatchHearts show={Boolean(revealed && state.matched)} />
        </View>
      )}
    </GameShell>
  );
};

const useStyles = createStyles((theme) => ({
  stage: { flex: 1, gap: 20, justifyContent: 'center' },
  bubble: { borderRadius: Radii.xl, paddingHorizontal: 22, paddingVertical: 26, marginBottom: 6, backgroundColor: theme.isDark ? '#2D5674' : '#D3ECFB' },
  tail: { position: 'absolute', bottom: -9, left: 38, width: 22, height: 22, borderRadius: 5, transform: [{ rotate: '45deg' }], backgroundColor: theme.isDark ? '#2D5674' : '#D3ECFB' },
  question: { ...Typography.display, fontSize: 25, lineHeight: 33, color: theme.colors.text },
  options: { gap: 10 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, borderRadius: Radii.lg, paddingHorizontal: 18, paddingVertical: 10, borderWidth: 2, borderColor: 'transparent', backgroundColor: theme.colors.card, ...Shadows.card },
  chosen: { borderColor: theme.colors.secondary },
  both: { borderColor: theme.colors.primary, backgroundColor: theme.colors.roseTint },
  faded: { opacity: 0.55 },
  optionText: { ...Typography.h3, flex: 1, color: theme.colors.text },
}));
