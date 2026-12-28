import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import { Hand, HandArt } from '../../components/games/art/HandArt';
import { GameShell } from '../../components/games/GameShell';
import { HeartShape } from '../../components/ui/Hearts';
import { PressableScale } from '../../components/ui/PressableScale';
import { useGameSession } from '../../hooks/useGameSession';
import { useLayout } from '../../hooks/useLayout';
import { haptic } from '../../services/haptics';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';

interface Round {
  round: number;
  picks: Record<string, Hand | null>;
  winnerUserId: string | null;
}
interface State {
  round: number;
  target: number;
  scores: Record<string, number>;
  history: Round[];
  myPick: Hand | null;
  partnerPicked: boolean;
}

const HANDS: { hand: Hand; label: string }[] = [
  { hand: 'rock', label: 'Rock' },
  { hand: 'paper', label: 'Paper' },
  { hand: 'scissors', label: 'Scissors' },
];
const REVEAL_MS = 2600;

/** One player's side of the table: hidden, ready, or shown. */
const Side: React.FC<{ name: string; hand: Hand | null; ready: boolean; result: 'won' | 'lost' | 'tied' | null; size: number; mirrored?: boolean }> = ({
  name, hand, ready, result, size, mirrored,
}) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const shake = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (ready && !hand) shake.value = withRepeat(withSequence(withTiming(-1, { duration: 260 }), withTiming(1, { duration: 260 })), -1, true);
    else shake.value = withTiming(0, { duration: 120 });
  }, [hand, ready, shake]);
  useEffect(() => {
    scale.value = result === 'won' ? withDelay(320, withSpring(1.1, { damping: 7 })) : result === 'lost' ? withDelay(320, withTiming(0.88)) : withTiming(1);
  }, [result, scale]);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: shake.value * 7 }, { scale: scale.value }] }));

  return (
    <View style={styles.side}>
      <Animated.View style={[styles.plate, { width: size, height: size, borderRadius: size / 2 }, result === 'won' && styles.wonPlate, animated]}>
        {hand ? (
          <Animated.View entering={ZoomIn.springify().damping(12)} style={mirrored ? styles.mirrored : undefined}>
            <HandArt hand={hand} size={size * 0.62} />
          </Animated.View>
        ) : (
          <HeartShape size={size * 0.34} color={ready ? theme.colors.primary : theme.colors.border} />
        )}
      </Animated.View>
      <Text style={styles.sideText} numberOfLines={1}>
        {hand ? (result === 'won' ? `${name} took it` : name) : ready ? 'Ready' : 'Choosing…'}
      </Text>
    </View>
  );
};

export const RockPaperScissorsScreen: React.FC = () => {
  const styles = useStyles();
  const { contentWidth, isCompact } = useLayout();
  const game = useGameSession<State>('rock_paper_scissors');
  const { state, me, partner, isMyMove, session } = game;

  // A settled round is shown before the next one begins. A finished match keeps showing its last round.
  const last = state?.history[state.history.length - 1] ?? null;
  const seen = useRef<number | null>(null);
  const [showing, setShowing] = useState(false);
  useEffect(() => {
    if (!last) {
      seen.current = 0;
      return;
    }
    // Returning to a game that is under way should not replay old rounds.
    if (seen.current === null) {
      seen.current = last.round;
      return;
    }
    if (last.round === seen.current) return;
    seen.current = last.round;
    setShowing(true);
    haptic(last.winnerUserId === me.id ? 'success' : 'heartbeat');
    const timer = setTimeout(() => setShowing(false), REVEAL_MS);
    return () => clearTimeout(timer);
  }, [last, me.id]);

  const over = session?.status === 'completed';
  const reveal = (showing || over) && last;
  const resultFor = (id: string) => (!reveal ? null : !reveal.winnerUserId ? 'tied' : reveal.winnerUserId === id ? 'won' : 'lost');
  const plate = Math.min(contentWidth * 0.36, isCompact ? 112 : 150);
  const pick = Math.min((contentWidth - 24) / 3, 130);

  return (
    <GameShell
      type="rock_paper_scissors"
      game={game}
      subtitle={state ? `First to ${state.target}` : undefined}
      mine={isMyMove && !reveal}
      prompt={
        reveal
          ? reveal.winnerUserId
            ? reveal.winnerUserId === me.id
              ? 'You win this round'
              : `${partner.name} wins this round`
            : 'Same mind, same hand'
          : state?.myPick
            ? `Waiting for ${partner.name}`
            : 'Choose your hand in secret'
      }
      footer={
        <View style={styles.hands}>
          {HANDS.map(({ hand, label }) => {
            const chosen = !reveal && state?.myPick === hand;
            return (
              <PressableScale
                key={hand}
                disabled={!isMyMove || Boolean(reveal)}
                accessibilityLabel={label}
                accessibilityState={{ selected: chosen }}
                onPress={() => game.play({ type: 'pick', hand, round: state?.round })}
                style={[styles.hand, { width: pick }, chosen && styles.chosen, !chosen && Boolean(state?.myPick) && !reveal && styles.faded]}
              >
                <HandArt hand={hand} size={pick * 0.56} />
                <Text style={styles.handLabel}>{label}</Text>
              </PressableScale>
            );
          })}
        </View>
      }
    >
      {state && (
        <View style={styles.table}>
          <Side name="You" hand={reveal ? reveal.picks[me.id] : state.myPick} ready={Boolean(state.myPick)} result={resultFor(me.id)} size={plate} />
          <Side name={partner.name} hand={reveal ? reveal.picks[partner.id] : null} ready={state.partnerPicked} result={resultFor(partner.id)} size={plate} mirrored />
        </View>
      )}
    </GameShell>
  );
};

const useStyles = createStyles((theme) => ({
  table: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', paddingVertical: 20 },
  side: { alignItems: 'center', gap: 12 },
  plate: { alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.card, ...Shadows.soft },
  wonPlate: { borderWidth: 4, borderColor: theme.colors.primary },
  mirrored: { transform: [{ scaleX: -1 }] },
  sideText: { ...Typography.label, color: theme.colors.textSecondary },
  hands: { flexDirection: 'row', justifyContent: 'space-between' },
  hand: { alignItems: 'center', gap: 6, paddingVertical: 14, borderRadius: Radii.lg, backgroundColor: theme.colors.card, borderWidth: 2, borderColor: 'transparent', ...Shadows.card },
  chosen: { borderColor: theme.colors.primary, backgroundColor: theme.colors.roseTint },
  faded: { opacity: 0.5 },
  handLabel: { ...Typography.label, color: theme.colors.text },
}));
