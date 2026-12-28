import { ImageStyle, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { useTheme } from './ThemeProvider';
import { AppTheme } from './tokens';

type NamedStyles<T> = { [K in keyof T]: ViewStyle | TextStyle | ImageStyle };

/** Theme-aware StyleSheet, built once per theme. Returns a hook. */
export function createStyles<T extends NamedStyles<T> | NamedStyles<any>>(
  factory: (theme: AppTheme) => T & NamedStyles<any>,
): () => T {
  const cache = new Map<AppTheme, T>();
  return function useStyles() {
    const { theme } = useTheme();
    let styles = cache.get(theme);
    if (!styles) {
      styles = StyleSheet.create(factory(theme)) as T;
      cache.set(theme, styles);
    }
    return styles;
  };
}
