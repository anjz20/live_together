import React from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { HEART_PATH } from '../../ui/Hearts';

export type Hand = 'rock' | 'paper' | 'scissors';

export const HandArt: React.FC<{ hand: Hand; size: number }> = ({ hand, size }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    {hand === 'rock' && (
      <>
        <Path d="M10 66 C6 44 22 26 44 22 C66 16 92 32 92 58 C92 80 74 86 50 86 C28 86 13 82 10 66 Z" fill="#9C84B8" />
        <Path d="M10 66 C13 82 28 86 50 86 C74 86 92 80 92 58 C84 72 66 76 48 74 C32 73 18 72 10 66 Z" fill="#836BA1" />
        <Path d="M26 46 C32 37 41 33 52 33" stroke="#CDBCE0" strokeWidth="6" strokeLinecap="round" fill="none" />
        <Path d="M62 44 L70 52 L66 61" stroke="#836BA1" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    )}
    {hand === 'paper' && (
      <G transform="rotate(-6 50 50)">
        <Path d="M22 10 H64 L80 26 V84 Q80 90 74 90 H22 Q16 90 16 84 V16 Q16 10 22 10 Z" fill="#FFFFFF" stroke="#F0D5E6" strokeWidth="2.5" />
        <Path d="M64 10 V20 Q64 26 70 26 H80 Z" fill="#F7C6DB" />
        <Path d="M27 36 H66 M27 48 H69 M27 60 H54" stroke="#DCC5EA" strokeWidth="4.5" strokeLinecap="round" />
        <G transform="translate(54 64) scale(0.95)">
          <Path d={HEART_PATH} fill="#EC6FA3" />
        </G>
      </G>
    )}
    {hand === 'scissors' && (
      <>
        <Path d="M34 64 L72 12 Q78 16 75 23 L46 70 Z" fill="#C9BED6" />
        <Path d="M66 64 L28 12 Q22 16 25 23 L54 70 Z" fill="#E4DCEC" />
        <Circle cx="30" cy="76" r="13" fill="none" stroke="#E4588F" strokeWidth="8" />
        <Circle cx="70" cy="76" r="13" fill="none" stroke="#E4588F" strokeWidth="8" />
        <Circle cx="50" cy="52" r="4" fill="#6B5380" />
      </>
    )}
  </Svg>
);
