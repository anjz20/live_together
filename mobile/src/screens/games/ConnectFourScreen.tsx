import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { GameShell } from '../../components/games/GameShell';
import { HeartShape } from '../../components/ui/Hearts';
import { useGameSession } from '../../hooks/useGameSession';
import { useLayout } from '../../hooks/useLayout';
import { haptic } from '../../services/haptics';
import { Radii, Shadows } from '../../theme/tokens';

const COLUMNS = 7;
const ROWS = 6;

interface State {
  board: (string | null)[];
  colors: Record<string, 'rose' | 'violet'>;
  winner: string | null;
  winningCells: number[] | null;
  isDraw: boolean;
  lastMove: number | null;
}

const DISC = { rose: { face: '#F285AF', rim: '#D65689', heart: '#FFD9E7' }, violet: { face: '#B28AF5', rim: '#8450D6', heart: '#EADCFF' } };

const Disc: React.FC<{ size: number; color: 'rose' | 'violet'; winning?: boolean }> = ({ size, color, winning }) => {
  const glow = useSharedValue(0);
  useEffect(() => {
    if (winning) glow.value = withDelay(500, withRepeat(withSequence(withTiming(1, { duration: 420 }), withTiming(0, { duration: 420 })), -1));
  }, [glow, winning]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: 1 + glow.value * 0.3 }] }));
  const tone = DISC[color];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: tone.face, borderWidth: size * 0.09, borderColor: tone.rim, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={animated}>
        <HeartShape size={size * 0.46} color={winning ? '#FFFFFF' : tone.heart} />
      </Animated.View>
    </View>
  );
};

/** Falls from above the board and settles, faster the further it drops. */
const FallingDisc: React.FC<{ row: number; column: number; cell: number; color: 'rose' | 'violet'; winning: boolean }> = ({ row, column, cell, color, winning }) => {
  const offset = useSharedValue(-(row + 1.4) * cell);
  useEffect(() => {
    const duration = 190 + row * 60;
    offset.value = withSequence(
      withTiming(0, { duration, easing: Easing.in(Easing.quad) }),
      withTiming(-cell * 0.16, { duration: 80, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 90, easing: Easing.in(Easing.quad) }),
    );
  }, [cell, offset, row]);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));
  const size = cell * 0.84;
  return (
    <Animated.View style={[{ position: 'absolute', left: column * cell + (cell - size) / 2, top: row * cell + (cell - size) / 2 }, animated]}>
      <Disc size={size} color={color} winning={winning} />
    </Animated.View>
  );
};

export const ConnectFourScreen: React.FC = () => {
  const { boardSize, contentWidth } = useLayout();
  const game = useGameSession<State>('connect_four');
  const { state, me, partner, isMyMove, sending } = game;
  const [aim, setAim] = useState<number | null>(null);
  const width = Math.min(contentWidth, boardSize(330) * (COLUMNS / (ROWS + 1)), 480);
  const cell = Math.floor((width - 16) / COLUMNS);
  const w = cell * COLUMNS;
  const h = cell * ROWS;
  const myColor = state?.colors[me.id] ?? 'violet';
  const partnerColor = myColor === 'rose' ? 'violet' : 'rose';

  // One sheet with holes cut through it, laid over the discs so they really drop behind the board.
  const sheet = useMemo(() => {
    const r = cell * 0.4;
    const holes = Array.from({ length: ROWS * COLUMNS }, (_, i) => {
      const cx = ((i % COLUMNS) + 0.5) * cell;
      const cy = (Math.floor(i / COLUMNS) + 0.5) * cell;
      return `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
    });
    return `M0 0 H${w} V${h} H0 Z ${holes.join(' ')}`;
  }, [cell, h, w]);

  return (
    <GameShell
      type="connect_four"
      game={game}
      tones={{ me: myColor, partner: partnerColor }}
      hideScores
      prompt={
        state?.winner ? (state.winner === me.id ? 'Four hearts in a row!' : `${partner.name} connected four`) : state?.isDraw ? 'The board is full' : isMyMove ? 'Your turn. Tap a column.' : `${partner.name} is choosing a column`
      }
    >
      {state && (
        <View style={styles.center}>
          <View style={{ width: w, height: cell, justifyContent: 'center' }}>
            {aim !== null && isMyMove && (
              <View style={{ marginLeft: aim * cell + cell * 0.08 }}>
                <Disc size={cell * 0.84} color={myColor} />
              </View>
            )}
          </View>
          <View style={[styles.frame, Shadows.soft]}>
            <View style={{ width: w, height: h }}>
              <View style={[StyleSheet.absoluteFill, styles.back]} />
              {state.board.map((owner, index) =>
                owner ? (
                  <FallingDisc
                    key={`${game.session?._id}-${index}`}
                    row={Math.floor(index / COLUMNS)}
                    column={index % COLUMNS}
                    cell={cell}
                    color={state.colors[owner]}
                    winning={Boolean(state.winningCells?.includes(index))}
                  />
                ) : null,
              )}
              <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
                <Defs>
                  <LinearGradient id="sheet" x1="0" y1="0" x2="1" y2="1">
                    <Stop offset="0" stopColor="#7B82EC" />
                    <Stop offset="1" stopColor="#5A5FD0" />
                  </LinearGradient>
                </Defs>
                <Path d={sheet} fill="url(#sheet)" fillRule="evenodd" />
              </Svg>
              <View style={[StyleSheet.absoluteFill, styles.columns]}>
                {Array.from({ length: COLUMNS }, (_, column) => {
                  const full = state.board[column] !== null;
                  return (
                    <Pressable
                      key={column}
                      disabled={!isMyMove || sending || full}
                      accessibilityRole="button"
                      accessibilityLabel={`Column ${column + 1}${full ? ', full' : ''}`}
                      onPressIn={() => setAim(column)}
                      onPressOut={() => setAim(null)}
                      onPress={() => {
                        haptic('tap');
                        game.play({ type: 'drop', column });
                      }}
                      style={[styles.column, aim === column && styles.aimed]}
                    />
                  );
                })}
              </View>
            </View>
          </View>
        </View>
      )}
    </GameShell>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  frame: { padding: 8, borderRadius: Radii.xl, backgroundColor: '#5A5FD0' },
  back: { backgroundColor: '#3E4299', borderRadius: 8 },
  columns: { flexDirection: 'row' },
  column: { flex: 1, borderRadius: 10 },
  aimed: { backgroundColor: 'rgba(255,255,255,0.18)' },
});
