import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInLeft, FadeInRight, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { ChoiceFooter, ChoiceGameState, MatchHearts, Pickers } from '../../components/games/boards/ChoiceParts';
import { GameProgress } from '../../components/games/GameProgress';
import { GameShell } from '../../components/games/GameShell';
import { PressableScale } from '../../components/ui/PressableScale';
import { useGameSession } from '../../hooks/useGameSession';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';

/** Two doors. The one you open grows, the other steps back. */
const Door: React.FC<{ index: 0 | 1; text: string; chosen: boolean; dimmed: boolean; disabled: boolean; onPress: () => void; children: React.ReactNode }> = ({
  index, text, chosen, dimmed, disabled, onPress, children,
}) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const grow = useAnimatedStyle(() => ({ flexGrow: withSpring(chosen ? 1.35 : 1, { damping: 18 }), opacity: withSpring(dimmed ? 0.62 : 1) }));
  const surface = index === 0 ? (theme.isDark ? '#6B2F50' : '#FFD3E3') : theme.isDark ? '#4A3277' : '#DFCFFD';
  return (
    <Animated.View entering={(index === 0 ? FadeInLeft : FadeInRight).duration(320)} style={styles.doorWrap}>
      <Animated.View style={[styles.doorWrap, grow]}>
        <PressableScale
          disabled={disabled}
          scaleTo={0.97}
          onPress={onPress}
          accessibilityLabel={text}
          accessibilityState={{ selected: chosen, disabled }}
          style={[styles.door, { backgroundColor: surface }, chosen && { borderColor: index === 0 ? theme.colors.primary : theme.colors.secondary }]}
        >
          <Text style={styles.doorText}>{text}</Text>
          {children}
        </PressableScale>
      </Animated.View>
    </Animated.View>
  );
};

export const WouldYouRatherScreen: React.FC = () => {
  const styles = useStyles();
  const game = useGameSession<ChoiceGameState>('would_you_rather');
  const { state, partner, isMyMove, sending } = game;
  const revealed = state?.phase === 'revealed';
  const matches = state?.history.filter((round) => round.matched).length ?? 0;

  return (
    <GameShell
      type="would_you_rather"
      game={game}
      hideScores
      subtitle={state ? `${state.round + 1} of ${state.totalRounds}` : undefined}
      prompt={revealed ? (state?.matched ? 'Same door!' : 'Two different doors') : state?.myAnswer != null ? `Waiting for ${partner.name}` : 'Would you rather…'}
      summary={`You picked the same door ${matches} ${matches === 1 ? 'time' : 'times'} out of ${state?.totalRounds ?? 8}.`}
      footer={<ChoiceFooter game={game} verdict={state?.matched ? 'That settles that.' : 'So, who is going to convince who?'} />}
    >
      {state && (
        <View style={styles.stage}>
          <GameProgress round={state.round + (revealed ? 1 : 0)} total={state.totalRounds} />
          <View key={state.round} style={styles.doors}>
            {state.question.options.map((text, index) => (
              <Door
                key={text}
                index={index as 0 | 1}
                text={text}
                chosen={state.myAnswer === index}
                dimmed={state.myAnswer !== null && state.myAnswer !== index && state.partnerAnswer !== index}
                disabled={!isMyMove || sending}
                onPress={() => game.play({ type: 'answer', round: state.round, option: index })}
              >
                <Pickers game={game} option={index} />
              </Door>
            ))}
            <View style={styles.or} pointerEvents="none">
              <Text style={styles.orText}>or</Text>
            </View>
          </View>
          <MatchHearts show={Boolean(revealed && state.matched)} />
        </View>
      )}
    </GameShell>
  );
};

const useStyles = createStyles((theme) => ({
  stage: { flex: 1, gap: 16 },
  doors: { flex: 1, minHeight: 320, gap: 12 },
  doorWrap: { flex: 1 },
  door: { flex: 1, borderRadius: Radii.xl + 6, borderWidth: 3, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center', padding: 22, gap: 12 },
  doorText: { ...Typography.display, fontSize: 25, lineHeight: 33, textAlign: 'center', color: theme.colors.text },
  or: { position: 'absolute', alignSelf: 'center', top: '50%', marginTop: -25, width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.card, ...Shadows.soft },
  orText: { ...Typography.h3, color: theme.colors.roseInk },
}));
