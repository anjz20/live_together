import React from 'react';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { BrandColors } from '../../theme/tokens';

export const TogetherLogo: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Defs>
      <LinearGradient id="heartGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <Stop offset="0" stopColor={BrandColors.primaryRose} />
        <Stop offset="1" stopColor={BrandColors.deepPurple} />
      </LinearGradient>
    </Defs>
    <Path
      d="M32 56C32 56 8 40.5 8 22.5C8 14.5 14.5 8 22.5 8C27.2 8 30.8 10.4 32 13.5C33.2 10.4 36.8 8 41.5 8C49.5 8 56 14.5 56 22.5C56 40.5 32 56 32 56Z"
      fill="url(#heartGrad)"
    />
  </Svg>
);
