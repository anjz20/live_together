import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { HEART_PATH } from '../ui/Hearts';

const Heart: React.FC<{ x: number; y: number; size: number; color: string }> = ({ x, y, size, color }) => (
  <G transform={`translate(${x} ${y}) scale(${size / 24}) translate(-12 -12)`}>
    <Path d={HEART_PATH} fill={color} />
  </G>
);

/** A letter. Sealed with wax, or open with the page showing. */
export const EnvelopeArt: React.FC<{ width: number; open?: boolean; paper?: string; flap?: string; seal?: string }> = ({
  width, open = false, paper = '#F9C2D6', flap = '#F3A5C3', seal = '#C23A78',
}) => (
  <Svg width={width} height={(width * 90) / 120} viewBox="0 0 120 90">
    {open ? (
      <>
        <Path d="M10 38 L60 6 L110 38 Z" fill={flap} />
        <Rect x="22" y="14" width="76" height="60" rx="5" fill="#FFFFFF" />
        <Path d="M34 27 H80 M34 37 H86 M34 47 H68" stroke="#E7D3EC" strokeWidth="4" strokeLinecap="round" />
        <Path d="M10 40 L60 68 L110 40 V80 Q110 86 104 86 H16 Q10 86 10 80 Z" fill={paper} />
        <Path d="M12 84 L48 61 M108 84 L72 61" stroke={flap} strokeWidth="3" strokeLinecap="round" />
      </>
    ) : (
      <>
        <Rect x="10" y="16" width="100" height="68" rx="8" fill={paper} />
        <Path d="M13 82 L46 52 M107 82 L74 52" stroke={flap} strokeWidth="3" strokeLinecap="round" />
        <Path d="M12 20 Q14 16 18 16 H102 Q106 16 108 20 L66 55 Q60 60 54 55 Z" fill={flap} />
        <Circle cx="60" cy="54" r="12" fill={seal} />
        <Heart x={60} y={54.6} size={12} color="#FFFFFF" />
      </>
    )}
  </Svg>
);

export type GiftKind = 'hug' | 'kiss' | 'hearts' | 'coffee';

export const GiftArt: React.FC<{ kind: GiftKind; width: number }> = ({ kind, width }) => (
  <Svg width={width} height={width} viewBox="0 0 100 100">
    {kind === 'hug' && (
      <>
        {/* Two people, one hug. */}
        <Circle cx="37" cy="34" r="14" fill="#F2C6A5" />
        <Path d="M23 33 Q23 17 38 17 Q52 17 51 30 Q42 30 37 24 Q32 33 23 33 Z" fill="#6B4630" />
        <Circle cx="62" cy="39" r="13" fill="#F7D3B8" />
        <Path d="M50 38 Q48 24 62 24 Q77 24 76 42 Q76 52 73 56 Q74 42 66 33 Q58 38 50 38 Z" fill="#A6563A" />
        <Path d="M14 92 Q13 52 37 52 Q50 52 54 64 L54 92 Z" fill="#7FA8D9" />
        <Path d="M88 92 Q88 56 64 56 Q52 57 49 68 V92 Z" fill="#F07FAA" />
        <Path d="M30 68 Q52 62 74 72" stroke="#7FA8D9" strokeWidth="12" strokeLinecap="round" fill="none" />
        <Circle cx="75" cy="72" r="6" fill="#F2C6A5" />
        <Heart x={50} y={11} size={15} color="#E4588F" />
      </>
    )}
    {kind === 'kiss' && (
      <>
        <Path d="M10 46 C22 34 32 24 41 28 C46 30 48 34 50 34 C52 34 54 30 59 28 C68 24 78 34 90 46 C80 66 66 78 50 78 C34 78 20 66 10 46 Z" fill="#E4406F" />
        <Path d="M10 46 C26 46 36 42 50 47 C64 42 74 46 90 46 C76 52 64 56 50 56 C36 56 24 52 10 46 Z" fill="#A9214C" />
        <Path d="M36 68 Q50 74 62 68" stroke="#FF9DBB" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <Path d="M30 37 Q36 32 41 34" stroke="#FF9DBB" strokeWidth="4" strokeLinecap="round" fill="none" />
        <Path d="M84 14 L86.4 20.6 L93 23 L86.4 25.4 L84 32 L81.6 25.4 L75 23 L81.6 20.6 Z" fill="#F7B93E" />
      </>
    )}
    {kind === 'hearts' && (
      <>
        <Path d="M50 92 C52 78 44 72 48 58" stroke="#CDB6EE" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <Path d="M50 92 C46 80 30 76 28 62 M50 92 C56 80 72 74 73 56" stroke="#CDB6EE" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <Heart x={27} y={43} size={35} color="#A77BF0" />
        <Heart x={74} y={38} size={35} color="#F7A3C2" />
        <Heart x={49} y={33} size={46} color="#E4588F" />
        <Path d="M36 26 C36 21 40 18 44 18" stroke="#FFC4DC" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      </>
    )}
    {kind === 'coffee' && (
      <>
        <Path d="M38 26 C32 20 44 16 38 8 M54 26 C48 20 60 16 54 8" stroke="#D9BFA6" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <Path d="M72 46 H80 Q91 46 91 57 Q91 69 77 69 H70" stroke="#E98FB2" strokeWidth="7" fill="none" />
        <Path d="M18 36 H74 V66 Q74 84 56 84 H36 Q18 84 18 66 Z" fill="#F7A8C4" />
        <Path d="M18 36 H74 V44 Q46 50 18 44 Z" fill="#7A4A32" />
        <Heart x={46} y={65} size={21} color="#FFFFFF" />
        <Path d="M12 91 H80" stroke="#DCC5EA" strokeWidth="5" strokeLinecap="round" />
      </>
    )}
  </Svg>
);
