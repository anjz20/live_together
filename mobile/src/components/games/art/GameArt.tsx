import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { GameType } from '../../../types/realtime';
import { HEART_PATH } from '../../ui/Hearts';

const ROSE = '#EC6FA3';
const VIOLET = '#8B4FE0';
const INK = '#4A2A5E';
const PAPER = '#FFFFFF';

const Heart: React.FC<{ x: number; y: number; size: number; color: string; rotate?: number }> = ({ x, y, size, color, rotate = 0 }) => (
  <G transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size / 24}) translate(-12 -12)`}>
    <Path d={HEART_PATH} fill={color} />
  </G>
);

const Cross: React.FC<{ x: number; y: number; size: number; color: string }> = ({ x, y, size, color }) => (
  <Path d={`M${x - size} ${y - size} L${x + size} ${y + size} M${x + size} ${y - size} L${x - size} ${y + size}`} stroke={color} strokeWidth={size * 0.62} strokeLinecap="round" />
);

const Die: React.FC<{ x: number; y: number; size: number; rotate: number }> = ({ x, y, size, rotate }) => (
  <G transform={`translate(${x} ${y}) rotate(${rotate}) translate(${-size / 2} ${-size / 2})`}>
    <Rect width={size} height={size} rx={size * 0.24} fill={PAPER} />
    {[0.26, 0.5, 0.74].map((at) => (
      <Circle key={at} cx={size * at} cy={size * at} r={size * 0.085} fill={ROSE} />
    ))}
    <Circle cx={size * 0.74} cy={size * 0.26} r={size * 0.085} fill={ROSE} />
    <Circle cx={size * 0.26} cy={size * 0.74} r={size * 0.085} fill={ROSE} />
  </G>
);

const ART: Record<GameType, React.ReactNode> = {
  tic_tac_toe: (
    <>
      <G transform="rotate(-7 60 50)">
        <Rect x="22" y="12" width="76" height="76" rx="16" fill={PAPER} />
        <Path d="M47 20 V80 M73 20 V80 M30 37 H90 M30 63 H90" stroke="#F3D3E4" strokeWidth="4" strokeLinecap="round" />
        <Cross x={34.5} y={25.5} size={5.4} color={ROSE} />
        <Cross x={60} y={50} size={5.4} color={ROSE} />
        <Cross x={85.5} y={74.5} size={5.4} color={ROSE} />
        <Circle cx="85.5" cy="25.5" r="6.6" fill="none" stroke={VIOLET} strokeWidth="4.6" />
        <Circle cx="34.5" cy="74.5" r="6.6" fill="none" stroke={VIOLET} strokeWidth="4.6" />
      </G>
      <Path d="M24 14 L97 85" stroke={ROSE} strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round" transform="rotate(-7 60 50)" />
    </>
  ),
  ludo: (
    <>
      <G transform="rotate(6 60 50)">
        <Rect x="20" y="10" width="80" height="80" rx="14" fill={PAPER} />
        <Rect x="25" y="15" width="29" height="29" rx="9" fill="#FBC3D9" />
        <Rect x="66" y="56" width="29" height="29" rx="9" fill="#D7C0FB" />
        <Rect x="66" y="15" width="29" height="29" rx="9" fill="#FFE1BF" />
        <Rect x="25" y="56" width="29" height="29" rx="9" fill="#CDEBDD" />
        <Path d="M60 14 V86 M24 50 H96" stroke="#F2E3EE" strokeWidth="9" />
        <Heart x={60} y={50} size={17} color={ROSE} />
        <Heart x={39.5} y={29.5} size={15} color={ROSE} />
        <Heart x={80.5} y={70.5} size={15} color={VIOLET} />
      </G>
      <Die x={98} y={24} size={28} rotate={16} />
    </>
  ),
  connect_four: (
    <>
      <Rect x="16" y="18" width="88" height="68" rx="13" fill="#5C63D8" />
      {[0, 1, 2, 3].flatMap((row) =>
        [0, 1, 2, 3, 4].map((col) => {
          const rose = (row === 3 && col < 3) || (row === 2 && col === 1);
          const violet = (row === 3 && col === 3) || (row === 2 && col === 2) || (row === 1 && col === 1);
          return (
            <Circle key={`${row}${col}`} cx={27 + col * 16.5} cy={28 + row * 16} r="6.2" fill={rose ? '#FF9DC4' : violet ? '#D9BFFF' : '#454BB4'} />
          );
        }),
      )}
      <Circle cx="93" cy="12" r="8.5" fill="#FF9DC4" />
      <Heart x={93} y={12.6} size={9} color={PAPER} />
    </>
  ),
  memory_match: (
    <>
      {[
        { x: 32, y: 50, r: -16, face: 'back' },
        { x: 60, y: 44, r: 0, face: 'heart' },
        { x: 88, y: 50, r: 16, face: 'heart' },
      ].map(({ x, y, r, face }) => (
        <G key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <Rect x="-17" y="-25" width="34" height="50" rx="8" fill={face === 'back' ? '#3FA583' : PAPER} />
          {face === 'back' ? (
            <>
              <Rect x="-12" y="-20" width="24" height="40" rx="5" fill="none" stroke="#A8E5CF" strokeWidth="1.8" />
              <Heart x={0} y={0} size={12} color="#A8E5CF" />
            </>
          ) : (
            <Heart x={0} y={0} size={21} color={ROSE} />
          )}
        </G>
      ))}
      <Path d="M60 90 L62 85 L64 90 L69 92 L64 94 L62 99 L60 94 L55 92 Z" fill="#F7B955" />
    </>
  ),
  who_knows_whom: (
    <>
      <Path d="M8 92 Q10 70 26 68 Q18 62 19 48 Q21 32 37 32 Q50 33 51 47 L55 55 L50 58 Q50 66 42 66 L43 70 Q52 74 54 92 Z" fill={ROSE} />
      <Path d="M112 92 Q110 70 94 68 Q102 62 101 48 Q99 32 83 32 Q70 33 69 47 L65 55 L70 58 Q70 66 78 66 L77 70 Q68 74 66 92 Z" fill={VIOLET} />
      <Path d="M60 8 Q74 8 74 18 Q74 28 62 28 L58 33 L57 28 Q46 27 46 18 Q46 8 60 8 Z" fill={PAPER} />
      <Heart x={60} y={18.4} size={13} color={ROSE} />
    </>
  ),
  truth_or_dare: (
    <>
      <G transform="translate(44 52) rotate(-12)">
        <Rect x="-24" y="-34" width="48" height="68" rx="10" fill={PAPER} />
        <Rect x="-19" y="-29" width="38" height="58" rx="7" fill="none" stroke="#F9C9D2" strokeWidth="2" />
        <Path d="M0 -14 C-10 -14 -11 -4 -3 -1 L0 6 L3 -1 C11 -4 10 -14 0 -14 Z M-3 12 H3" fill="#E5607A" stroke="#E5607A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </G>
      <G transform="translate(78 50) rotate(11)">
        <Rect x="-24" y="-34" width="48" height="68" rx="10" fill="#D94A64" />
        <Path d="M1 22 C-14 20 -15 4 -6 -5 C-6 2 -1 1 -1 -5 C-1 -13 3 -18 9 -22 C8 -13 17 -7 16 6 C15 16 9 22 1 22 Z" fill="#FFD08A" />
        <Path d="M2 19 C-5 17 -5 9 1 3 C2 7 6 6 6 2 C11 8 10 17 2 19 Z" fill={PAPER} />
      </G>
    </>
  ),
  would_you_rather: (
    <>
      <Path d="M16 90 V38 Q16 14 36 14 Q56 14 56 38 V90 Z" fill="#F4A6C4" />
      <Path d="M64 90 V38 Q64 14 84 14 Q104 14 104 38 V90 Z" fill="#B592F0" />
      <Path d="M23 90 V40 Q23 21 36 21 Q49 21 49 40 V90 Z" fill="#FFE4EF" />
      <Path d="M71 90 V40 Q71 21 84 21 Q97 21 97 40 V90 Z" fill="#EADDFF" />
      <Circle cx="36" cy="43" r="8" fill="#F7B955" />
      <Path d="M36 30 V32 M36 54 V56 M23.5 43 H25.5 M46.5 43 H48.5" stroke="#F7B955" strokeWidth="2.6" strokeLinecap="round" />
      <Path d="M88 34 A10 10 0 1 0 92 50 A12 12 0 0 1 88 34 Z" fill={VIOLET} />
      <Circle cx="45" cy="62" r="2.4" fill="#C9557F" />
      <Circle cx="75" cy="62" r="2.4" fill={INK} />
      <Path d="M8 91 H112" stroke="#D9A441" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  couple_quiz: (
    <>
      <Path fill="#4AA6DC" d="M14 16 H62 Q72 16 72 26 V48 Q72 58 62 58 H36 L22 70 V58 Q12 58 12 48 V26 Q12 16 22 16 Z" />
      <Path fill={PAPER} d="M58 38 H98 Q108 38 108 48 V68 Q108 78 98 78 V90 L84 78 H58 Q48 78 48 68 V48 Q48 38 58 38 Z" />
      <Path d="M35 31 Q35 25 41.5 25 Q48 25 48 31 Q48 35.5 41.5 38 V41 M41.5 48 V48.4" stroke={PAPER} strokeWidth="4.4" strokeLinecap="round" fill="none" />
      <Path d="M66 58 L75 66 L91 49" stroke={ROSE} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  rock_paper_scissors: (
    <>
      <Path d="M14 62 Q12 44 28 40 Q44 34 50 48 Q56 64 42 70 Q20 76 14 62 Z" fill="#A98FC0" />
      <Path d="M21 53 Q25 45 34 45" stroke="#D3C0E3" strokeWidth="4" strokeLinecap="round" fill="none" />
      <G transform="rotate(8 78 36)">
        <Rect x="60" y="12" width="36" height="46" rx="5" fill={PAPER} />
        <Path d="M67 24 H88 M67 32 H88 M67 40 H80" stroke="#E6CDE8" strokeWidth="3" strokeLinecap="round" />
        <Heart x={87} y={48} size={10} color={ROSE} />
      </G>
      <Path d="M58 88 L92 62 M58 66 L92 90" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <Circle cx="98" cy="58" r="7.5" fill="none" stroke={ROSE} strokeWidth="4.6" />
      <Circle cx="98" cy="93" r="7.5" fill="none" stroke={ROSE} strokeWidth="4.6" transform="translate(0 -1)" />
    </>
  ),
  draw_guess: (
    <>
      <Rect x="14" y="14" width="74" height="66" rx="10" fill={PAPER} transform="rotate(-4 51 47)" />
      <Path d="M49 66 C38 58 27 50 30 38 C33 29 45 31 49 40 C52 30 66 27 69 38 C71 49 59 59 48 67" stroke={ROSE} strokeWidth="4.4" strokeLinecap="round" fill="none" />
      <G transform="translate(66 72) rotate(-43)">
        <Path d="M0 -5 L-11 0 L0 5 Z" fill="#FFE0B5" />
        <Path d="M-7 -1.8 L-11 0 L-7 1.8 Z" fill={INK} />
        <Rect x="0" y="-5" width="42" height="10" fill="#6FAF45" />
        <Rect x="0" y="-1.7" width="42" height="3.4" fill="#8BCB60" />
        <Rect x="42" y="-5" width="6" height="10" fill="#D9D2DE" />
        <Path d="M48 -5 H53 Q57 -5 57 0 Q57 5 53 5 H48 Z" fill="#F29BBF" />
      </G>
    </>
  ),
};

/** A small picture of each game being played. */
export const GameArt: React.FC<{ type: GameType; width: number }> = ({ type, width }) => (
  <Svg width={width} height={(width * 100) / 120} viewBox="0 0 120 100">
    {ART[type]}
  </Svg>
);
