import React, { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { HeartShape } from '../ui/Hearts';

/** The record turns, and the arm rests on it, only while the song is really playing. */
export const Turntable: React.FC<{ size: number; artworkUrl?: string | null; playing: boolean }> = ({ size, artworkUrl, playing }) => {
  const turn = useSharedValue(0);
  const arm = useSharedValue(0);

  useEffect(() => {
    arm.value = withTiming(playing ? 1 : 0, { duration: 520, easing: Easing.inOut(Easing.quad) });
    if (playing) {
      const from = turn.value % 360;
      turn.value = from;
      turn.value = withRepeat(withTiming(from + 360, { duration: 7000, easing: Easing.linear }), -1, false);
    } else cancelAnimation(turn);
    return () => cancelAnimation(turn);
  }, [arm, playing, turn]);

  const discStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  const armStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${-24 + arm.value * 24}deg` }] }));
  const label = size * 0.42;

  return (
    <View style={{ width: size * 1.24, height: size }} accessibilityLabel={playing ? 'Record playing' : 'Record paused'}>
      <Animated.View style={[{ width: size, height: size }, styles.center, discStyle]}>
        <Svg width={size} height={size} viewBox="0 0 200 200" style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="vinyl" cx="42%" cy="36%" r="75%">
              <Stop offset="0" stopColor="#4B3158" />
              <Stop offset="0.6" stopColor="#1C0F24" />
              <Stop offset="1" stopColor="#0F0714" />
            </RadialGradient>
          </Defs>
          <Circle cx="100" cy="100" r="99" fill="url(#vinyl)" />
          {[88, 78, 68, 58, 49].map((r) => (
            <Circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#FFFFFF" strokeOpacity={0.07} strokeWidth={1.4} />
          ))}
          <Path d="M100 12 A88 88 0 0 1 170 47" fill="none" stroke="#FFD9EC" strokeOpacity={0.3} strokeWidth={5} strokeLinecap="round" />
          <Path d="M100 188 A88 88 0 0 1 30 153" fill="none" stroke="#D9C2FF" strokeOpacity={0.24} strokeWidth={5} strokeLinecap="round" />
        </Svg>
        <View style={[styles.center, styles.label, { width: label, height: label, borderRadius: label / 2 }]}>
          {artworkUrl ? <Image source={{ uri: artworkUrl }} style={StyleSheet.absoluteFill} /> : <HeartShape size={label * 0.5} color="#FFFFFF" />}
          <View style={styles.hole} />
        </View>
      </Animated.View>
      <Animated.View style={[styles.arm, { width: size * 0.3, height: size * 0.86 }, armStyle]}>
        <Svg width="100%" height="100%" viewBox="0 0 60 172">
          <Path d="M46 14 L46 96 Q46 112 34 122 L16 138" fill="none" stroke="#E9D9F3" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M21 128 L10 140 Q6 145 11 149 Q16 153 20 148 L30 137 Z" fill="#F08BB6" />
          <Circle cx="46" cy="14" r="12" fill="#8A6A9E" />
          <Circle cx="46" cy="14" r="5" fill="#E9D9F3" />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  label: { overflow: 'hidden', backgroundColor: '#D9568F' },
  hole: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#1C0F24', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  arm: { position: 'absolute', right: 0, top: 0, transformOrigin: '77% 8%' },
});
