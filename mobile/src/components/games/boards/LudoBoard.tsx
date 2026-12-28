import React, { useEffect, useMemo, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { haptic } from '../../../services/haptics';
import { useTheme } from '../../../theme/ThemeProvider';
import { Shadows } from '../../../theme/tokens';
import { HEART_PATH, HeartShape } from '../../ui/Hearts';
import { HOME_LANE, LudoColor, SAFE_CELLS, spotFor, START, TRACK, walk } from './ludoPath';

const HOP_MS = 135;
export const LUDO_COLORS: Record<LudoColor, { main: string; deep: string; soft: string; pale: string }> = {
  rose: { main: '#F07FAA', deep: '#CF4A80', soft: '#FBC6DA', pale: '#FFE9F1' },
  violet: { main: '#A77BF0', deep: '#7341C8', soft: '#D9C5FB', pale: '#F2EAFF' },
};

const SmallHeart: React.FC<{ x: number; y: number; size: number; color: string }> = ({ x, y, size, color }) => (
  <G transform={`translate(${x} ${y}) scale(${size / 24}) translate(-12 -12)`}>
    <Path d={HEART_PATH} fill={color} />
  </G>
);

/** The board itself never moves, so it is drawn once. One cell is ten units. */
const BoardArt = React.memo<{ size: number }>(({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 150 150">
    <Rect width="150" height="150" rx="9" fill="#FFFBF6" />
    <Rect x="1.5" y="1.5" width="57" height="57" rx="9" fill={LUDO_COLORS.rose.soft} />
    <Rect x="91.5" y="91.5" width="57" height="57" rx="9" fill={LUDO_COLORS.violet.soft} />
    <Rect x="9" y="9" width="42" height="42" rx="12" fill="#FFFFFF" />
    <Rect x="99" y="99" width="42" height="42" rx="12" fill="#FFFFFF" />
    {(['rose', 'violet'] as const).flatMap((color) =>
      [0, 1, 2, 3].map((token) => {
        const spot = spotFor(color, token, 0);
        return <Circle key={`${color}${token}`} cx={spot.x * 10 + 5} cy={spot.y * 10 + 5} r="7" fill={LUDO_COLORS[color].pale} stroke={LUDO_COLORS[color].soft} strokeWidth="1" />;
      }),
    )}

    {/* The two corners nobody plays from: the day and the night you share. */}
    <Rect x="91.5" y="1.5" width="57" height="57" rx="9" fill="#FFE6C6" />
    <Circle cx="120" cy="31" r="12" fill="#FBC15E" />
    <Path d="M120 11 V15 M120 47 V51 M100 31 H104 M136 31 H140 M105.9 16.9 L108.7 19.7 M131.3 42.3 L134.1 45.1 M105.9 45.1 L108.7 42.3 M131.3 19.7 L134.1 16.9" stroke="#FBC15E" strokeWidth="2.6" strokeLinecap="round" />
    <Path d="M97 53 C101 45 108 46 110 50 C113 44 122 45 123 53 Z" fill="#FFFFFF" />
    <Rect x="1.5" y="91.5" width="57" height="57" rx="9" fill="#CFE3F7" />
    <Path d="M36 106 A15 15 0 1 0 45 128 A12.5 12.5 0 0 1 36 106 Z" fill="#6E8FD0" />
    <Circle cx="44" cy="111" r="1.6" fill="#FFFFFF" />
    <Circle cx="14" cy="105" r="1.4" fill="#FFFFFF" />
    <Circle cx="50" cy="119" r="1.2" fill="#FFFFFF" />
    <Circle cx="13" cy="137" r="1.6" fill="#FFFFFF" />

    {TRACK.map((spot, index) => {
      const start = index === START.rose ? 'rose' : index === START.violet ? 'violet' : null;
      return (
        <Rect
          key={index}
          x={spot.x * 10 + 0.55}
          y={spot.y * 10 + 0.55}
          width="8.9"
          height="8.9"
          rx="2.4"
          fill={start ? LUDO_COLORS[start].main : '#FFFFFF'}
          stroke={start ? LUDO_COLORS[start].deep : '#EBDCE8'}
          strokeWidth="0.6"
        />
      );
    })}
    {SAFE_CELLS.map((index) => (
      <SmallHeart
        key={index}
        x={TRACK[index].x * 10 + 5}
        y={TRACK[index].y * 10 + 5}
        size={6.4}
        color={index === START.rose || index === START.violet ? '#FFFFFF' : '#E3CDE6'}
      />
    ))}
    {(['rose', 'violet'] as const).flatMap((color) =>
      HOME_LANE[color].map((spot) => <Rect key={`${color}${spot.x}`} x={spot.x * 10 + 0.55} y={spot.y * 10 + 0.55} width="8.9" height="8.9" rx="2.4" fill={LUDO_COLORS[color].main} opacity="0.85" />),
    )}
    {[1, 2, 3, 4, 5].flatMap((y) => [
      <Rect key={`t${y}`} x="70.55" y={y * 10 + 0.55} width="8.9" height="8.9" rx="2.4" fill="#FFF0DA" />,
      <Rect key={`b${y}`} x="70.55" y={y * 10 + 80.55} width="8.9" height="8.9" rx="2.4" fill="#E4EFFA" />,
    ])}
    <Rect x="60" y="60" width="30" height="30" rx="5" fill="#FFFFFF" />
    <Path d="M61 63 L75 75 L61 87 Q60 87 60 85 V65 Q60 63 61 63 Z" fill={LUDO_COLORS.rose.soft} />
    <Path d="M89 63 L75 75 L89 87 Q90 87 90 85 V65 Q90 63 89 63 Z" fill={LUDO_COLORS.violet.soft} />
    <SmallHeart x={75} y={67.5} size={9} color="#F3B7CF" />
    <SmallHeart x={75} y={83.5} size={9} color="#C9ADF3" />
  </Svg>
));

interface TokenProps {
  color: LudoColor;
  token: number;
  position: number;
  cell: number;
  /** Tokens sharing a square fan out so each can be seen and tapped. */
  crowd: { index: number; of: number };
  movable: boolean;
  label: string;
  onPress: () => void;
}

const Token: React.FC<TokenProps> = ({ color, token, position, cell, crowd, movable, label, onPress }) => {
  const size = cell * (position === 57 ? 0.72 : crowd.of > 1 ? 0.78 : 0.94);
  const fan = crowd.of > 1 ? (crowd.index - (crowd.of - 1) / 2) * cell * 0.34 : 0;
  const start = useRef(spotFor(color, token, position)).current;
  const x = useSharedValue(start.x * cell);
  const y = useSharedValue(start.y * cell);
  const hop = useSharedValue(0);
  const glow = useSharedValue(0);
  const previous = useRef({ position, cell });

  useEffect(() => {
    const before = previous.current;
    previous.current = { position, cell };
    const end = spotFor(color, token, position);
    if (before.position === position) {
      x.value = end.x * cell;
      y.value = end.y * cell;
      return;
    }
    if (position < before.position) {
      // Sent home: wait for the token that did it to arrive, then drift back.
      const timing = { duration: 520, easing: Easing.inOut(Easing.quad) };
      x.value = withDelay(620, withTiming(end.x * cell, timing));
      y.value = withDelay(620, withTiming(end.y * cell, timing));
      return;
    }
    const steps = walk(color, token, before.position, position);
    const timing = { duration: HOP_MS, easing: Easing.inOut(Easing.quad) };
    x.value = withSequence(...steps.map((spot) => withTiming(spot.x * cell, timing)));
    y.value = withSequence(...steps.map((spot) => withTiming(spot.y * cell, timing)));
    hop.value = withRepeat(withSequence(withTiming(1, { duration: HOP_MS / 2 }), withTiming(0, { duration: HOP_MS / 2 })), steps.length);
  }, [cell, color, hop, position, token, x, y]);

  useEffect(() => {
    if (movable) glow.value = withRepeat(withTiming(1, { duration: 620, easing: Easing.inOut(Easing.quad) }), -1, true);
    else {
      cancelAnimation(glow);
      glow.value = withTiming(0, { duration: 120 });
    }
  }, [glow, movable]);

  const place = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value - hop.value * cell * 0.35 }] }));
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: 1 + glow.value * 0.16 }] }));
  const halo = useAnimatedStyle(() => ({ opacity: glow.value * 0.55, transform: [{ scale: 1 + glow.value * 0.55 }] }));
  const tone = LUDO_COLORS[color];

  return (
    <Animated.View style={[styles.token, { width: cell, height: cell, zIndex: movable ? 3 : 2 }, place]} pointerEvents={movable ? 'auto' : 'none'}>
      <Pressable
        onPress={onPress}
        disabled={!movable}
        hitSlop={cell * 0.3}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[styles.center, { width: cell, height: cell, transform: [{ translateX: fan }] }]}
      >
        <Animated.View style={[styles.halo, { width: size, height: size, borderRadius: size, backgroundColor: tone.main }, halo]} />
        <Animated.View style={[styles.center, Shadows.card, { width: size, height: size, borderRadius: size / 2, backgroundColor: tone.main, borderWidth: size * 0.1, borderColor: '#FFFFFF' }, pulse]}>
          <HeartShape size={size * 0.46} color="#FFFFFF" />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
};

interface BoardProps {
  size: number;
  tokens: Record<string, number[]>;
  colors: Record<string, LudoColor>;
  myId: string;
  partnerName: string;
  /** Tokens this player may move right now. */
  movable: number[];
  onMove: (token: number) => void;
}

export const LudoBoard: React.FC<BoardProps> = ({ size, tokens, colors, myId, partnerName, movable, onMove }) => {
  const { theme } = useTheme();
  const cell = size / 15;
  const pieces = useMemo(() => {
    const all = Object.entries(tokens).flatMap(([userId, positions]) =>
      positions.map((position, token) => {
        const spot = spotFor(colors[userId], token, position);
        return { userId, token, position, key: `${spot.x},${spot.y}` };
      }),
    );
    return all.map((piece) => {
      const together = all.filter((other) => other.key === piece.key);
      return { ...piece, crowd: { index: together.indexOf(piece), of: together.length } };
    });
  }, [colors, tokens]);

  return (
    <View style={[styles.board, Shadows.soft, { width: size + 12, backgroundColor: theme.isDark ? '#5C3B6E' : '#FFFFFF' }]}>
      <View style={{ width: size, height: size }}>
        <BoardArt size={size} />
        {pieces.map(({ userId, token, position, crowd }) => (
          <Token
            key={`${userId}-${token}`}
            color={colors[userId]}
            token={token}
            position={position}
            cell={cell}
            crowd={crowd}
            movable={userId === myId && movable.includes(token)}
            label={`${userId === myId ? 'Your' : `${partnerName}'s`} token ${token + 1}, ${position === 0 ? 'in the yard' : position === 57 ? 'home' : `step ${position} of 57`}`}
            onPress={() => {
              haptic('tap');
              onMove(token);
            }}
          />
        ))}
      </View>
    </View>
  );
};

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
  6: [[29, 24], [29, 50], [29, 76], [71, 24], [71, 50], [71, 76]],
};

interface DiceProps {
  value: number;
  /** Changes with every roll, so the same number twice still tumbles. */
  rollId: number;
  color: LudoColor;
  size: number;
  canRoll: boolean;
  onRoll: () => void;
}

export const TUMBLE_MS = 720;

export const Dice: React.FC<DiceProps> = ({ value, rollId, color, size, canRoll, onRoll }) => {
  const { theme } = useTheme();
  const spin = useSharedValue(0);
  const lift = useSharedValue(0);
  const invite = useSharedValue(0);
  const [face, setFace] = React.useState(value);
  const lastRoll = useRef(rollId);
  const tone = LUDO_COLORS[color];

  useEffect(() => {
    if (lastRoll.current === rollId) return setFace(value);
    lastRoll.current = rollId;
    haptic('select');
    spin.value = 0;
    spin.value = withTiming(2, { duration: TUMBLE_MS, easing: Easing.out(Easing.cubic) });
    lift.value = withSequence(withTiming(1, { duration: TUMBLE_MS * 0.4, easing: Easing.out(Easing.quad) }), withSpring(0, { damping: 9, stiffness: 190 }));
    // The faces that flash past are only for show. The number was decided by the server.
    const shuffle = setInterval(() => setFace((shown) => (shown % 6) + 1), 75);
    const settle = setTimeout(() => {
      clearInterval(shuffle);
      setFace(value);
    }, TUMBLE_MS - 160);
    return () => {
      clearInterval(shuffle);
      clearTimeout(settle);
    };
  }, [lift, rollId, spin, value]);

  useEffect(() => {
    if (canRoll) invite.value = withRepeat(withSequence(withTiming(1, { duration: 480 }), withTiming(0, { duration: 480 })), -1);
    else {
      cancelAnimation(invite);
      invite.value = withTiming(0, { duration: 120 });
    }
  }, [canRoll, invite]);

  const body = useAnimatedStyle(() => ({
    transform: [{ translateY: -lift.value * size * 0.5 }, { rotate: `${spin.value * 360 + invite.value * 6 - 3 * invite.value}deg` }, { scale: 1 + invite.value * 0.05 + lift.value * 0.1 }],
  }));

  return (
    <Pressable disabled={!canRoll} onPress={onRoll} hitSlop={14} accessibilityRole="button" accessibilityLabel={canRoll ? 'Roll the dice' : `Dice shows ${value}`}>
      <Animated.View style={[styles.center, Shadows.soft, { width: size, height: size, borderRadius: size * 0.26, backgroundColor: canRoll ? tone.main : theme.colors.card, borderWidth: 3, borderColor: tone.main }, body]}>
        <Svg width={size * 0.8} height={size * 0.8} viewBox="0 0 100 100">
          {PIPS[face].map(([cx, cy], index) => (
            <Circle key={index} cx={cx} cy={cy} r="10" fill={canRoll ? '#FFFFFF' : tone.main} />
          ))}
        </Svg>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  board: { padding: 6, borderRadius: 22, alignSelf: 'center' },
  token: { position: 'absolute', left: 0, top: 0 },
  center: { alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute' },
});
