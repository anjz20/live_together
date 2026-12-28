import { Platform, TextStyle, ViewStyle } from 'react-native';

export const BrandColors = {
  primaryRose: '#E879A9',
  lavender: '#C084FC',
  deepPurple: '#9333EA',
  accentPurple: '#A855F7',
  blushPink: '#FBCFE8',
  background: '#FFF9F5',
  white: '#FFFFFF',
  darkBackground: '#1F1226',
  darkSurface: '#33203D',
  darkBorder: '#4A3155',
  lightBorder: '#F1E1EC',
  textPrimaryLight: '#38263D',
  textSecondaryLight: '#77657F',
  textPrimaryDark: '#FFF4FA',
  textSecondaryDark: '#CDB3D6',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#DC2F55',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const Radii = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 26,
  pill: 999,
};

export const Shadows: Record<'soft' | 'card', ViewStyle> = {
  soft: {
    shadowColor: '#7E3BB8',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 22,
    elevation: 8,
  },
  card: {
    shadowColor: '#7E3BB8',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
};

/**
 * Headings use the platform's own serif for a love-letter feel; text uses the system sans.
 * Both exist on every device, so nothing depends on font files being bundled.
 */
const DISPLAY = Platform.select({ ios: 'Georgia', default: 'serif' });

const display = (fontSize: number, lineHeight: number): TextStyle => ({
  fontFamily: DISPLAY,
  fontSize,
  lineHeight,
  fontWeight: '700',
  letterSpacing: -0.2,
});

export const Typography = {
  display: display(34, 42),
  h1: display(27, 34),
  h2: display(21, 28),
  h3: { fontSize: 16, lineHeight: 22, fontWeight: '700' } as TextStyle,
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' } as TextStyle,
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' } as TextStyle,
  caption: { fontSize: 12, lineHeight: 17, fontWeight: '500' } as TextStyle,
};

export interface AppTheme {
  isDark: boolean;
  colors: {
    background: string;
    card: string;
    /** Translucent surface with a bright edge, for content that floats over the page art. */
    glass: string;
    glassEdge: string;
    text: string;
    textSecondary: string;
    border: string;
    /** Fine rules between rows of text. */
    hairline: string;
    primary: string;
    /** Rose and violet that stay readable as text on this theme's background. */
    roseInk: string;
    violetInk: string;
    secondary: string;
    accent: string;
    blush: string;
    deepPurple: string;
    white: string;
    success: string;
    warning: string;
    danger: string;
    roseTint: string;
    violetTint: string;
    creamTint: string;
    mintTint: string;
    overlay: string;
    skeleton: string;
  };
  gradients: {
    /** Reserved for the one main action on a screen. */
    brand: [string, string];
    page: [string, string, string];
    hero: [string, string, string];
    night: [string, string];
  };
}

export const lightTheme: AppTheme = {
  isDark: false,
  colors: {
    background: BrandColors.background,
    card: BrandColors.white,
    glass: 'rgba(255, 255, 255, 0.74)',
    glassEdge: 'rgba(255, 255, 255, 0.95)',
    text: BrandColors.textPrimaryLight,
    textSecondary: BrandColors.textSecondaryLight,
    border: BrandColors.lightBorder,
    hairline: '#DDCBD8',
    primary: BrandColors.primaryRose,
    roseInk: '#C23A78',
    violetInk: '#7B2FD0',
    secondary: BrandColors.lavender,
    accent: BrandColors.accentPurple,
    blush: BrandColors.blushPink,
    deepPurple: BrandColors.deepPurple,
    white: BrandColors.white,
    success: BrandColors.success,
    warning: BrandColors.warning,
    danger: BrandColors.danger,
    roseTint: '#FDE7F0',
    violetTint: '#F1E8FE',
    creamTint: '#FFF0E0',
    mintTint: '#E1F5EC',
    overlay: 'rgba(45, 25, 53, 0.5)',
    skeleton: '#F0E2EE',
  },
  gradients: {
    brand: ['#DB5A93', '#8E3EE2'],
    page: ['#FFF9F5', '#FFF4F7', '#F8F0FF'],
    hero: ['#FFE9F1', '#F9E4F8', '#E9DDFE'],
    night: ['#4A2A5E', '#2B1638'],
  },
};

export const darkTheme: AppTheme = {
  isDark: true,
  colors: {
    background: BrandColors.darkBackground,
    card: BrandColors.darkSurface,
    glass: 'rgba(255, 255, 255, 0.08)',
    glassEdge: 'rgba(255, 255, 255, 0.14)',
    text: BrandColors.textPrimaryDark,
    textSecondary: BrandColors.textSecondaryDark,
    border: BrandColors.darkBorder,
    hairline: '#5C4468',
    primary: BrandColors.primaryRose,
    roseInk: '#FF9CC6',
    violetInk: '#D3AEFF',
    secondary: BrandColors.lavender,
    accent: BrandColors.accentPurple,
    blush: BrandColors.blushPink,
    deepPurple: BrandColors.deepPurple,
    white: BrandColors.white,
    success: '#34D399',
    warning: '#FBBF24',
    danger: '#FF7A97',
    roseTint: '#4C2740',
    violetTint: '#402657',
    creamTint: '#473240',
    mintTint: '#24443F',
    overlay: 'rgba(12, 5, 16, 0.68)',
    skeleton: '#422B4D',
  },
  gradients: {
    brand: ['#DB5A93', '#8E3EE2'],
    page: ['#241529', '#1F1226', '#1A1029'],
    hero: ['#4A2742', '#40264F', '#33235A'],
    night: ['#4A2A5E', '#2B1638'],
  },
};
