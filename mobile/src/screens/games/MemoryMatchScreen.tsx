import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { MemoryArt, MemorySymbol } from '../../components/games/art/MemoryArt';
import { GameShell } from '../../components/games/GameShell';
import { HeartShape } from '../../components/ui/Hearts';
import { useGameSession } from '../../hooks/useGameSession';
import { useLayout } from '../../hooks/useLayout';
import { haptic } from '../../services/haptics';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows } from '../../theme/tokens';

interface State {
  cards: (MemorySymbol | null)[];
  matchedBy: (string | null)[];
  open: number | null;
  lastPair: { cards: [number, number]; matched: boolean; userId: string; id: number } | null;
  scores: Record<string, number>;
}

const SIDE = 4;
const MISS_VISIBLE_MS = 1300;

const Card: React.FC<{ index: number; size: number; symbol: MemorySymbol | null; owner: 'mine' | 'theirs' | null; canFlip: boolean; onPress: () => void }> = ({
  index, size, symbol, owner, canFlip, onPress,
}) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const flip = useSharedValue(symbol ? 1 : 0);
  const pop = useSharedValue(1);
  // The face stays painted while the card turns away, so it never flips to an empty face.
  const face = useRef(symbol);
  if (symbol) face.current = symbol;

  useEffect(() => {
    flip.value = withSpring(symbol ? 1 : 0, { damping: 16, stiffness: 130 });
  }, [flip, symbol]);
  useEffect(() => {
    if (owner) pop.value = withSequence(withTiming(1.12, { duration: 160 }), withSpring(1));
  }, [owner, pop]);

  const back = useAnimatedStyle(() => ({ transform: [{ perspective: 700 }, { rotateY: `${interpolate(flip.value, [0, 1], [0, 180])}deg` }], opacity: flip.value < 0.5 ? 1 : 0 }));
  const front = useAnimatedStyle(() => ({ transform: [{ perspective: 700 }, { rotateY: `${interpolate(flip.value, [0, 1], [180, 360])}deg` }, { scale: pop.value }], opacity: flip.value < 0.5 ? 0 : 1 }));

  return (
    <Pressable
      disabled={!canFlip}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Card ${index + 1}, ${symbol ?? 'face down'}${owner ? (owner === 'mine' ? ', your pair' : ', their pair') : ''}`}
      style={{ width: size, height: size }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.card, back]}>
        <LinearGradient colors={theme.isDark ? ['#6C4390', '#8C3F6C'] : ['#C39BF3', '#F3A2C4']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.back}>
          <View style={styles.border}>
            <HeartShape size={size * 0.26} color="rgba(255,255,255,0.75)" />
          </View>
        </LinearGradient>
      </Animated.View>
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.card, styles.front, owner === 'mine' && { borderColor: theme.colors.secondary }, owner === 'theirs' && { borderColor: theme.colors.primary }, front]}
      >
        {face.current && <MemoryArt symbol={face.current} size={size * 0.66} />}
      </Animated.View>
    </Pressable>
  );
};

export const MemoryMatchScreen: React.FC = () => {
  const { boardSize } = useLayout();
  const game = useGameSession<State>('memory_match');
  const { state, me, partner, isMyMove, sending } = game;
  const gap = 9;
  const board = Math.min(boardSize(300), 460);
  const size = (board - gap * (SIDE - 1)) / SIDE;

  // The server keeps a missed pair face up until the next flip. Everyone gets the same moment to remember it.
  const [turnedBack, setTurnedBack] = useState(0);
  const pair = state?.lastPair;
  const missId = pair && !pair.matched ? pair.id : 0;
  useEffect(() => {
    if (!missId) return;
    const timer = setTimeout(() => setTurnedBack(missId), MISS_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [missId]);
  useEffect(() => {
    if (pair?.matched) haptic('success');
  }, [pair?.id, pair?.matched]);

  const hidden = (index: number) => Boolean(missId && turnedBack === missId && pair?.cards.includes(index));

  return (
    <GameShell
      type="memory_match"
      game={game}
      prompt={
        pair?.matched && state?.open === null
          ? pair.userId === me.id
            ? 'A pair! Go again.'
            : `${partner.name} found a pair`
          : isMyMove
            ? state?.open === null
              ? 'Your turn. Turn a card.'
              : 'Now find its match'
            : `${partner.name} is turning cards`
      }
    >
      {state && (
        <View style={{ width: board, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', gap }}>
          {state.cards.map((symbol, index) => {
            const owner = state.matchedBy[index];
            const shown = hidden(index) ? null : symbol;
            return (
              <Card
                key={`${game.session?._id}-${index}`}
                index={index}
                size={size}
                symbol={shown}
                owner={owner ? (owner === me.id ? 'mine' : 'theirs') : null}
                canFlip={isMyMove && !sending && !owner && state.open !== index}
                onPress={() => {
                  haptic('tap');
                  game.play({ type: 'flip', card: index });
                }}
              />
            );
          })}
        </View>
      )}
    </GameShell>
  );
};

const useStyles = createStyles((theme) => ({
  card: { borderRadius: Radii.md, backfaceVisibility: 'hidden' },
  back: { flex: 1, borderRadius: Radii.md, padding: 5 },
  border: { flex: 1, borderRadius: Radii.md - 5, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center' },
  front: { alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.card, borderWidth: 2.5, borderColor: theme.colors.border, ...Shadows.card },
}));
