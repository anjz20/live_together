export const BrandColors = {
  primaryRose: '#E879A9',
  lavender: '#C084FC',
  deepPurple: '#9333EA',
  blushPink: '#FBCFE8',
  background: '#FFF1F7',
  darkBackground: '#2D1935',
  white: '#FFFFFF',
  accentPurple: '#A855F7',
  // Semantic tokens
  darkCard: '#3B2346',
  darkBorder: '#523460',
  lightBorder: '#F5D0E6',
  textPrimaryLight: '#2D1935',
  textSecondaryLight: '#6B4C75',
  textPrimaryDark: '#FFF1F7',
  textSecondaryDark: '#D8B4E2',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const Radii = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
};

export const Typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  caption: { fontSize: 12, fontWeight: '500' as const },
};

export interface AppTheme {
  isDark: boolean;
  colors: {
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    border: string;
    primary: string;
    secondary: string;
    accent: string;
    blush: string;
    deepPurple: string;
    white: string;
    success: string;
    danger: string;
  };
}

export const lightTheme: AppTheme = {
  isDark: false,
  colors: {
    background: BrandColors.background,
    card: BrandColors.white,
    text: BrandColors.textPrimaryLight,
    textSecondary: BrandColors.textSecondaryLight,
    border: BrandColors.lightBorder,
    primary: BrandColors.primaryRose,
    secondary: BrandColors.lavender,
    accent: BrandColors.accentPurple,
    blush: BrandColors.blushPink,
    deepPurple: BrandColors.deepPurple,
    white: BrandColors.white,
    success: BrandColors.success,
    danger: BrandColors.danger,
  },
};

export const darkTheme: AppTheme = {
  isDark: true,
  colors: {
    background: BrandColors.darkBackground,
    card: BrandColors.darkCard,
    text: BrandColors.textPrimaryDark,
    textSecondary: BrandColors.textSecondaryDark,
    border: BrandColors.darkBorder,
    primary: BrandColors.primaryRose,
    secondary: BrandColors.lavender,
    accent: BrandColors.accentPurple,
    blush: BrandColors.blushPink,
    deepPurple: BrandColors.deepPurple,
    white: BrandColors.white,
    success: BrandColors.success,
    danger: BrandColors.danger,
  },
};
