import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { HEART_PATH } from '../../ui/Hearts';

export type MemorySymbol = 'heart' | 'rose' | 'ring' | 'letter' | 'moon' | 'star' | 'cake' | 'plane';

const ART: Record<MemorySymbol, React.ReactNode> = {
  heart: (
    <G transform="translate(8 8) scale(3.5)">
      <Path d={HEART_PATH} fill="#EC5F98" />
      <Path d="M6.4 9.6 C6.4 7.9 7.6 6.8 9 6.8" stroke="#FFC4DC" strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </G>
  ),
  rose: (
    <>
      <Path d="M50 90 C50 74 50 66 50 54" stroke="#4E9C6A" strokeWidth="6" strokeLinecap="round" fill="none" />
      <Path d="M50 78 C36 78 30 70 29 62 C41 61 49 67 50 78 Z M50 70 C62 70 68 63 69 56 C58 55 51 60 50 70 Z" fill="#6BBF88" />
      <Path d="M50 56 C32 56 26 42 28 24 C36 24 40 28 42 32 C43 22 47 15 50 11 C53 15 57 22 58 32 C60 28 64 24 72 24 C74 42 68 56 50 56 Z" fill="#DC3F6C" />
      <Path d="M50 47 C42 45 41 35 46 30 C54 28 60 36 55 42 C53 45 49 43 50 39" stroke="#FFB3C9" strokeWidth="3.6" strokeLinecap="round" fill="none" />
    </>
  ),
  ring: (
    <>
      <Circle cx="50" cy="62" r="24" fill="none" stroke="#F2B441" strokeWidth="9" />
      <Path d="M36 22 L44 13 H56 L64 22 L50 40 Z" fill="#8FD3F4" />
      <Path d="M36 22 H64 M44 13 L50 22 L56 13 M50 22 V38" stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinejoin="round" />
    </>
  ),
  letter: (
    <>
      <Rect x="14" y="26" width="72" height="52" rx="8" fill="#F9C2D6" />
      <Path d="M17 30 L50 57 L83 30" stroke="#D9568F" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <G transform="translate(50 60) scale(1.1) translate(-12 -12)">
        <Path d={HEART_PATH} fill="#D9568F" />
      </G>
    </>
  ),
  moon: (
    <>
      <Path d="M63 14 A38 38 0 1 0 86 62 A31 31 0 0 1 63 14 Z" fill="#8B63E8" />
      <Path d="M76 18 L78.6 25 L86 27.6 L78.6 30.2 L76 37.6 L73.4 30.2 L66 27.6 L73.4 25 Z" fill="#F7C75B" />
      <Circle cx="66" cy="50" r="3" fill="#F7C75B" />
    </>
  ),
  star: (
    <>
      <Path d="M50 10 L61.5 36.5 L90 39.5 L68.5 58.6 L75 87 L50 72 L25 87 L31.5 58.6 L10 39.5 L38.5 36.5 Z" fill="#F7B93E" stroke="#F7B93E" strokeWidth="6" strokeLinejoin="round" />
      <Circle cx="42" cy="51" r="3.4" fill="#8A5A0C" />
      <Circle cx="58" cy="51" r="3.4" fill="#8A5A0C" />
      <Path d="M43 60 Q50 67 57 60" stroke="#8A5A0C" strokeWidth="3.4" strokeLinecap="round" fill="none" />
    </>
  ),
  cake: (
    <>
      <Rect x="18" y="52" width="64" height="32" rx="7" fill="#F7A8C4" />
      <Path d="M18 58 C24 68 32 68 36 59 C41 69 50 69 54 59 C59 69 68 68 72 59 C76 66 82 65 82 58 V52 Q82 45 75 45 H25 Q18 45 18 52 Z" fill="#FFF3F8" />
      <Path d="M50 44 V28" stroke="#9B6BEA" strokeWidth="6" strokeLinecap="round" />
      <Path d="M50 24 C44 19 47 13 50 8 C53 13 56 19 50 24 Z" fill="#F7A53E" />
      <Path d="M12 87 H88" stroke="#C9A4DB" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  plane: (
    <>
      <Path d="M10 48 L88 14 L66 84 L46 62 Z" fill="#6BB6EA" />
      <Path d="M88 14 L46 62 L44 82 L56 72" fill="#3F8FCB" />
      <Path d="M88 14 L46 62" stroke="#FFFFFF" strokeWidth="2.6" />
      <Path d="M12 74 C18 70 24 72 28 78" stroke="#B9DDF6" strokeWidth="4" strokeLinecap="round" strokeDasharray="5 7" fill="none" />
    </>
  ),
};

export const MemoryArt: React.FC<{ symbol: MemorySymbol; size: number }> = ({ symbol, size }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    {ART[symbol]}
  </Svg>
);
