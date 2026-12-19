export const BrandColors = {
  primaryRose: '#E879A9',
  lavender: '#C084FC',
  deepPurple: '#9333EA',
  accentPurple: '#A855F7',
  blushPink: '#FBCFE8',
  background: '#FFF8FC',
  white: '#FFFFFF',
  darkBackground: '#2D1935',
  darkSurface: '#41294A',
  darkBorder: '#563961',
  lightBorder: '#F3D9E9',
  textPrimaryLight: '#38263D',
  textSecondaryLight: '#927E98',
  textPrimaryDark: '#FFF8FC',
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
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
};

export const Shadows = {
  soft: {
    shadowColor: '#9333EA',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  card: {
    shadowColor: '#38263D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
};

export const Typography = {
  h1: { fontFamily: 'Poppins-Bold', fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.5 },
  h2: { fontFamily: 'Poppins-SemiBold', fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontFamily: 'Poppins-SemiBold', fontSize: 17, fontWeight: '600' as const },
  body: { fontFamily: 'Inter-Regular', fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  caption: { fontFamily: 'Inter-Medium', fontSize: 12, fontWeight: '500' as const },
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
    card: BrandColors.darkSurface,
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
