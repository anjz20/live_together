import { Check } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import { GameController } from '../../../hooks/useGameSession';
import { createStyles } from '../../../theme/createStyles';
import { useTheme } from '../../../theme/ThemeProvider';
import { Radii, Typography } from '../../../theme/tokens';
import { Avatar } from '../../ui/Avatar';
import { RisingHearts } from '../../ui/Hearts';
import { GameButton } from '../GameButton';

/** State of the three games built on questions with answers to pick from. */
export interface ChoiceGameState {
  round: number;
  totalRounds: number;
  question: { text: string; options: string[] };
  phase: 'answering' | 'revealed';
  subjectUserId: string | null;
  myAnswer: number | null;
  partnerAnswered: boolean;
  partnerAnswer: number | null;
  matched: boolean | null;
  scores: Record<string, number>;
  history: { matched: boolean }[];
}

/** Faces land on the answers people gave. The partner's only appears once both are in. */
export const Pickers: React.FC<{ game: GameController<ChoiceGameState>; option: number }> = ({ game, option }) => {
  const { state, me, partner } = game;
  if (!state) return null;
  return (
    <View style={styles.pickers} pointerEvents="none">
      {state.myAnswer === option && (
        <Animated.View entering={ZoomIn.springify().damping(13)}>
          <Avatar name={me.name} uri={me.avatarUrl} size={34} tone="violet" />
        </Animated.View>
      )}
      {state.partnerAnswer === option && (
        <Animated.View entering={ZoomIn.delay(240).springify().damping(13)} style={state.myAnswer === option ? styles.overlap : undefined}>
          <Avatar name={partner.name} uri={partner.avatarUrl} size={34} />
        </Animated.View>
      )}
    </View>
  );
};

/** Below the answers: who is still thinking, then how it went and the way on. */
export const ChoiceFooter: React.FC<{ game: GameController<ChoiceGameState>; verdict: string }> = ({ game, verdict }) => {
  const { theme } = useTheme();
  const themed = useStyles();
  const { state, partner, session, sending } = game;
  if (!state || session?.status !== 'active') return null;
  if (state.phase === 'answering') {
    return (
      <View style={themed.status} accessibilityLiveRegion="polite">
        {state.partnerAnswered && <Check size={16} color={theme.colors.success} />}
        <Text style={themed.statusText}>{state.partnerAnswered ? `${partner.name} has answered` : `${partner.name} is thinking`}</Text>
      </View>
    );
  }
  return (
    <Animated.View entering={FadeInUp.delay(350)} style={styles.footer}>
      <Text style={themed.verdict}>{verdict}</Text>
      <GameButton
        title={state.round + 1 >= state.totalRounds ? 'See how you did' : 'Next question'}
        loading={sending}
        onPress={() => game.play({ type: 'next', round: state.round })}
      />
    </Animated.View>
  );
};

export const MatchHearts: React.FC<{ show: boolean }> = ({ show }) =>
  show ? (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <RisingHearts count={9} travel={320} />
    </View>
  ) : null;

const styles = StyleSheet.create({
  pickers: { flexDirection: 'row', minHeight: 34 },
  overlap: { marginLeft: -10 },
  footer: { gap: 10 },
});

const useStyles = createStyles((theme) => ({
  status: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: Radii.pill, backgroundColor: theme.colors.glass },
  statusText: { ...Typography.label, color: theme.colors.text },
  verdict: { ...Typography.h3, textAlign: 'center', color: theme.colors.text },
}));
