import React from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { HEART_PATH } from '../ui/Hearts';

/** Two seats, one screen. */
export const CinemaArt: React.FC<{ width: number }> = ({ width }) => (
  <Svg width={width} height={width * 0.56} viewBox="0 0 300 168">
    <Defs>
      <LinearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#FFC7DB" />
        <Stop offset="1" stopColor="#B892F6" />
      </LinearGradient>
      <LinearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#F3CBEA" stopOpacity="0.38" />
        <Stop offset="1" stopColor="#F3CBEA" stopOpacity="0" />
      </LinearGradient>
    </Defs>
    <Path d="M62 92 L238 92 L292 168 L8 168 Z" fill="url(#beam)" />
    <Rect x="56" y="10" width="188" height="88" rx="10" fill="url(#screen)" />
    <G transform="translate(129 33) scale(1.75)">
      <Path d={HEART_PATH} fill="#FFFFFF" />
      <Path d="M10.2 8.6 L15.4 12 L10.2 15.4 Z" fill="#C0508F" />
    </G>
    <Ellipse cx="150" cy="164" rx="112" ry="9" fill="#1A0D24" opacity="0.45" />
    <Path d="M92 168 V136 Q92 122 106 122 H138 Q148 122 148 134 V168 Z" fill="#8F4A78" />
    <Path d="M152 168 V134 Q152 122 162 122 H194 Q208 122 208 136 V168 Z" fill="#5F3A8E" />
    <Circle cx="126" cy="114" r="14" fill="#2A1535" />
    <Path d="M112 112 Q114 96 128 99 Q142 102 140 122 Q136 128 132 126 Z" fill="#3B1D4A" />
    <Circle cx="164" cy="112" r="14" fill="#2A1535" />
    <Path d="M151 108 Q154 95 166 97 Q178 99 178 110 Q166 104 151 108 Z" fill="#46265C" />
  </Svg>
);
