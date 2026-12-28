import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { GameShell } from '../../components/games/GameShell';
import { useGameSession } from '../../hooks/useGameSession';
import { useLayout } from '../../hooks/useLayout';
import { haptic } from '../../services/haptics';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows } from '../../theme/tokens';

type Symbol = 'X' | 'O';
interface State {
  board: (Symbol | null)[];
  symbols: Record<string, Symbol>;
  turnUserId: string;
  winner: string | null;
  winningLine: number[] | null;
  isDraw: boolean;
  lastMove: number | null;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const STROKE = 84;
const RING = 2 * Math.PI * 27;
const COLORS: Record<Symbol, string> = { X: '#E4588F', O: '#8B4FE0' };

/** Drawn stroke by stroke, the way a hand would. */
const Mark: React.FC<{ symbol: Symbol; size: number }> = ({ symbol, size }) => {
  const first = useSharedValue(1);
  const second = useSharedValue(1);
  useEffect(() => {
    first.value = withTiming(0, { duration: symbol === 'X' ? 170 : 360, easing: Easing.out(Easing.quad) });
    second.value = withDelay(150, withTiming(0, { duration: 170, easing: Easing.out(Easing.quad) }));
  }, [first, second, symbol]);
  const strokeA = useAnimatedProps(() => ({ strokeDashoffset: STROKE * first.value }));
  const strokeB = useAnimatedProps(() => ({ strokeDashoffset: STROKE * second.value }));
  const ring = useAnimatedProps(() => ({ strokeDashoffset: RING * first.value }));
  const common = { stroke: COLORS[symbol], strokeWidth: 13, strokeLinecap: 'round' as const, fill: 'none' };

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {symbol === 'X' ? (
        <>
          <AnimatedPath animatedProps={strokeA} d="M24 24 L76 76" strokeDasharray={STROKE} {...common} />
          <AnimatedPath animatedProps={strokeB} d="M76 24 L24 76" strokeDasharray={STROKE} {...common} />
        </>
      ) : (
        <AnimatedCircle animatedProps={ring} cx={50} cy={50} r={27} strokeDasharray={RING} transform="rotate(-90 50 50)" {...common} />
      )}
    </Svg>
  );
};

const Cell: React.FC<{ index: number; symbol: Symbol | null; size: number; winning: boolean; canPlay: boolean; onPress: () => void }> = ({
  index, symbol, size, winning, canPlay, onPress,
}) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const lift = useSharedValue(0);
  useEffect(() => {
    lift.value = winning ? withDelay(420, withSequence(withTiming(1, { duration: 200 }), withTiming(0.35, { duration: 260 }))) : 0;
  }, [lift, winning]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: 1 + lift.value * 0.1 }] }));
  return (
    <Pressable
      disabled={!canPlay}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, ${symbol ?? 'empty'}`}
    >
      {({ pressed }) => (
        <Animated.View
          style={[
            styles.cell,
            { width: size, height: size },
            symbol && { backgroundColor: symbol === 'X' ? theme.colors.roseTint : theme.colors.violetTint },
            pressed && styles.pressed,
            animated,
          ]}
        >
          {symbol && <Mark symbol={symbol} size={size * 0.86} />}
        </Animated.View>
      )}
    </Pressable>
  );
};

const WinningLine: React.FC<{ line: number[]; size: number; color: string }> = ({ line, size, color }) => {
  const progress = useSharedValue(1);
  useEffect(() => {
    progress.value = withDelay(380, withTiming(0, { duration: 420, easing: Easing.inOut(Easing.quad) }));
  }, [progress]);
  const cell = size / 3;
  const at = (index: number) => ({ x: ((index % 3) + 0.5) * cell, y: (Math.floor(index / 3) + 0.5) * cell });
  const from = at(line[0]);
  const to = at(line[2]);
  const length = Math.hypot(to.x - from.x, to.y - from.y) + cell;
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: length * progress.value }));
  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill} pointerEvents="none">
      <AnimatedPath animatedProps={animatedProps} d={`M${from.x} ${from.y} L${to.x} ${to.y}`} stroke={color} strokeOpacity={0.55} strokeWidth={cell * 0.13} strokeLinecap="round" strokeDasharray={length} />
    </Svg>
  );
};

export const TicTacToeScreen: React.FC = () => {
  const styles = useStyles();
  const { boardSize } = useLayout();
  const game = useGameSession<State>('tic_tac_toe');
  const { state, me, partner, isMyMove, sending } = game;
  const outer = Math.min(boardSize(300), 420);
  const inner = outer - 24;
  const gap = 8;
  const cell = (inner - gap * 2) / 3;
  const mySymbol = state?.symbols[me.id];
  const winnerSymbol = state?.winner ? state.symbols[state.winner] : null;

  return (
    <GameShell
      type="tic_tac_toe"
      game={game}
      tones={{ me: mySymbol === 'X' ? 'rose' : 'violet', partner: mySymbol === 'X' ? 'violet' : 'rose' }}
      badges={{ me: `plays ${mySymbol ?? ''}`, partner: `plays ${mySymbol === 'X' ? 'O' : 'X'}` }}
      hideScores
      prompt={
        state?.winner ? (state.winner === me.id ? 'Three in a row!' : `${partner.name} made three`) : state?.isDraw ? 'Nobody blinked' : isMyMove ? 'Your turn. Tap a square.' : `${partner.name} is making a move`
      }
    >
      {state && (
        <View style={[styles.board, { width: outer, height: outer }]}>
          <View style={[styles.grid, { width: inner, height: inner, gap }]}>
            {state.board.map((symbol, index) => (
              <Cell
                key={index}
                index={index}
                symbol={symbol}
                size={cell}
                winning={Boolean(state.winningLine?.includes(index))}
                canPlay={isMyMove && !sending && !symbol}
                onPress={() => {
                  haptic('tap');
                  game.play({ type: 'place', index });
                }}
              />
            ))}
            {state.winningLine && winnerSymbol && <WinningLine line={state.winningLine} size={inner} color={COLORS[winnerSymbol]} />}
          </View>
        </View>
      )}
    </GameShell>
  );
};

const useStyles = createStyles((theme) => ({
  board: { alignSelf: 'center', borderRadius: Radii.xl + 4, padding: 12, backgroundColor: theme.colors.card, ...Shadows.soft },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { borderRadius: Radii.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.isDark ? '#3E2849' : '#FBF3F9' },
  pressed: { backgroundColor: theme.colors.violetTint },
}));
