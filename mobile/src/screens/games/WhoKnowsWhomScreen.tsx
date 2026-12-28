import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { ChoiceFooter, ChoiceGameState, MatchHearts, Pickers } from '../../components/games/boards/ChoiceParts';
import { GameProgress } from '../../components/games/GameProgress';
import { GameShell } from '../../components/games/GameShell';
import { Avatar } from '../../components/ui/Avatar';
import { PressableScale } from '../../components/ui/PressableScale';
import { useGameSession } from '../../hooks/useGameSession';
import { useLayout } from '../../hooks/useLayout';
import { createStyles } from '../../theme/createStyles';
import { Radii, Shadows, Typography } from '../../theme/tokens';

const GAP = 10;

/** One question at a time about one of you: they answer, the other predicts. */
export const WhoKnowsWhomScreen: React.FC = () => {
  const styles = useStyles();
  const { contentWidth, isCompact } = useLayout();
  const game = useGameSession<ChoiceGameState>('who_knows_whom');
  const { state, me, partner, isMyMove, sending } = game;
  const revealed = state?.phase === 'revealed';
  const aboutMe = state?.subjectUserId === me.id;
  const half = (contentWidth - GAP) / 2;

  const prompt = !state
    ? ''
    : revealed
      ? state.matched
        ? aboutMe
          ? `${partner.name} knows you`
          : `You know ${partner.name}`
        : aboutMe
          ? `${partner.name} did not see that coming`
          : `${partner.name} surprised you`
      : state.myAnswer !== null
        ? `Waiting for ${partner.name}`
        : aboutMe
          ? 'Answer honestly'
          : `What did ${partner.name} pick?`;

  return (
    <GameShell
      type="who_knows_whom"
      game={game}
      subtitle={state ? `${state.round + 1} of ${state.totalRounds}` : undefined}
      prompt={prompt}
      badges={{ me: aboutMe ? 'answering' : 'guessing', partner: aboutMe ? 'guessing' : 'answering' }}
      footer={
        <ChoiceFooter
          game={game}
          verdict={
            state?.partnerAnswer == null || state?.myAnswer == null ? 'Someone ran out of time.' : state.matched ? `A point for ${aboutMe ? partner.name : 'you'}` : 'No point this time'
          }
        />
      }
    >
      {state && (
        <View style={styles.stage}>
          <GameProgress round={state.round + (revealed ? 1 : 0)} total={state.totalRounds} />
          <Animated.View key={`q${state.round}`} entering={FadeInDown.duration(280)} style={styles.portrait}>
            <Animated.View entering={ZoomIn.duration(300)}>
              <Avatar name={aboutMe ? me.name : partner.name} uri={aboutMe ? me.avatarUrl : partner.avatarUrl} size={isCompact ? 72 : 96} tone={aboutMe ? 'violet' : 'rose'} />
            </Animated.View>
            <Text style={styles.about}>{aboutMe ? 'This one is about you' : `This one is about ${partner.name}`}</Text>
            <Text style={styles.question}>{state.question.text}</Text>
          </Animated.View>
          <View key={`o${state.round}`} style={styles.options}>
            {state.question.options.map((text, index) => {
              const chosen = state.myAnswer === index;
              return (
                <PressableScale
                  key={text}
                  disabled={!isMyMove || sending}
                  accessibilityLabel={text}
                  accessibilityState={{ selected: chosen, disabled: !isMyMove }}
                  onPress={() => game.play({ type: 'answer', round: state.round, option: index })}
                  style={[styles.option, { width: half }, chosen && styles.chosen, revealed && !chosen && state.partnerAnswer !== index && styles.faded]}
                >
                  <Text style={styles.optionText}>{text}</Text>
                  <Pickers game={game} option={index} />
                </PressableScale>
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
  stage: { flex: 1, gap: 18, justifyContent: 'center' },
  portrait: { alignItems: 'center', gap: 6, paddingHorizontal: 8 },
  about: { ...Typography.label, color: theme.colors.violetInk, marginTop: 6 },
  question: { ...Typography.display, fontSize: 25, lineHeight: 33, textAlign: 'center', color: theme.colors.text },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  option: { minHeight: 108, borderRadius: Radii.xl, padding: 14, alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 2.5, borderColor: 'transparent', backgroundColor: theme.colors.card, ...Shadows.card },
  chosen: { borderColor: theme.colors.primary, backgroundColor: theme.colors.roseTint },
  faded: { opacity: 0.55 },
  optionText: { ...Typography.h3, textAlign: 'center', color: theme.colors.text },
}));
