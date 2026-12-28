import React from 'react';
import {
  ImageBackground, KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StatusBar, StyleProp, StyleSheet, View, ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useKeyboardVisible } from '../../hooks/useKeyboardVisible';
import { useLayout } from '../../hooks/useLayout';
import { useTheme } from '../../theme/ThemeProvider';

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  /** Leaves room for the floating tab bar. */
  tabbed?: boolean;
  /** Stays put above the scrolling content. */
  header?: React.ReactNode;
  footer?: React.ReactNode;
  gap?: number;
  /** The watercolour, for the pages before you are inside: welcome, sign in, pairing. */
  painted?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

/** The page every screen sits on: warm cream fading to lavender, or plum night. */
export const Screen: React.FC<Props> = ({
  children, scroll = true, tabbed = false, header, footer, gap = 18, painted = false, onRefresh, refreshing = false, contentStyle,
}) => {
  const { theme } = useTheme();
  const { insets, gutter, maxContentWidth, tabBarSpace } = useLayout();
  const column: ViewStyle = { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center', paddingHorizontal: gutter };
  const typing = useKeyboardVisible();
  // With the keyboard up the tab bar is gone, so nothing needs to clear it.
  const bottom = typing ? 12 : tabbed ? tabBarSpace : Math.max(insets.bottom, 16);

  const body = (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.fill, { paddingTop: insets.top + 8 }]}>
      <StatusBar translucent backgroundColor="transparent" barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      {header ? <View style={[column, styles.header]}>{header}</View> : null}
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[column, styles.scroll, { gap, paddingBottom: footer ? 16 : bottom }, contentStyle]}
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} colors={[theme.colors.primary]} />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[column, styles.fill, { gap, paddingBottom: footer ? 12 : bottom }, contentStyle]}>{children}</View>
      )}
      {footer ? <View style={[column, { paddingBottom: bottom }]}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );

  if (theme.isDark || !painted) return <LinearGradient colors={theme.gradients.page} style={styles.fill}>{body}</LinearGradient>;
  return (
    <ImageBackground source={require('../../assets/home-bg.jpg')} resizeMode="cover" style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      {body}
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { paddingBottom: 10 },
  scroll: { paddingTop: 4, flexGrow: 1 },
});
