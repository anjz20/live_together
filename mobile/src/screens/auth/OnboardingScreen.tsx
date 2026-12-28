import React, { useRef, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { GradientButton } from '../../components/ui/GradientButton';
import { PressableScale } from '../../components/ui/PressableScale';
import { Screen } from '../../components/ui/Screen';
import { TogetherLogo } from '../../components/ui/TogetherLogo';
import { useLayout } from '../../hooks/useLayout';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';

const SLIDES = [
  {
    title: 'Distance means so little when someone means so much.',
    desc: 'Stay close across time zones with daily questions, shared rituals and a space built just for two.',
  },
  {
    title: 'Make every moment feel closer.',
    desc: 'Listen to the same song, watch the same video, and play games live from wherever you are.',
  },
  {
    title: 'Your own little universe, together.',
    desc: 'Save memories, write Open When letters, and count down to your next anniversary.',
  },
];

const Dot: React.FC<{ active: boolean }> = ({ active }) => {
  const { theme } = useTheme();
  const animated = useAnimatedStyle(() => ({ width: withTiming(active ? 24 : 7, { duration: 220 }) }));
  return <Animated.View style={[styles.dot, { backgroundColor: active ? theme.colors.primary : theme.colors.violetTint }, animated]} />;
};

export const OnboardingScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { theme } = useTheme();
  const themed = useStyles();
  const { contentWidth, height, isCompact } = useLayout();
  const [index, setIndex] = useState(0);
  const pages = useRef<FlatList>(null);
  const art = Math.min(contentWidth * 0.86, height * (isCompact ? 0.36 : 0.42));
  const isLast = index === SLIDES.length - 1;

  return (
    <Screen
      painted
      scroll={false}
      header={
        <View style={styles.header}>
          <View style={styles.brand}>
            <TogetherLogo size={26} />
            <Text style={themed.brandText}>Together</Text>
          </View>
          <PressableScale onPress={onDone} accessibilityLabel="Skip introduction">
            <Text style={themed.skip}>Skip</Text>
          </PressableScale>
        </View>
      }
      footer={
        <View style={styles.footer}>
          <View style={styles.dots}>
            {SLIDES.map((_, i) => (
              <Dot key={i} active={i === index} />
            ))}
          </View>
          <GradientButton
            title={isLast ? 'Get started' : 'Continue'}
            onPress={() => (isLast ? onDone() : pages.current?.scrollToOffset({ offset: contentWidth * (index + 1), animated: true }))}
          />
        </View>
      }
    >
      <View style={styles.hero}>
        <View style={[themed.arch, { width: art * 0.84, height: art, borderTopLeftRadius: art, borderTopRightRadius: art }]}>
          <Image source={require('../../assets/couple-illustration.jpg')} style={styles.image} resizeMode="cover" accessibilityLabel="A couple holding hands" />
        </View>
      </View>
      <FlatList
        ref={pages}
        data={SLIDES}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        style={styles.pages}
        getItemLayout={(_, i) => ({ length: contentWidth, offset: contentWidth * i, index: i })}
        onScroll={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / contentWidth))}
        scrollEventThrottle={32}
        keyExtractor={(slide) => slide.title}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width: contentWidth }]}>
            <Text style={themed.title}>{item.title}</Text>
            <Text style={themed.desc}>{item.desc}</Text>
          </View>
        )}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  pages: { flexGrow: 0 },
  slide: { paddingHorizontal: 6, gap: 10 },
  footer: { gap: 20 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { height: 7, borderRadius: 4 },
});

const useStyles = createStyles((theme) => ({
  brandText: { ...Typography.h2, color: theme.colors.text },
  skip: { ...Typography.label, color: theme.colors.textSecondary, padding: 6 },
  arch: {
    overflow: 'hidden',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderWidth: 5,
    borderColor: theme.colors.glassEdge,
    backgroundColor: theme.colors.roseTint,
  },
  title: { ...Typography.h1, textAlign: 'center', color: theme.colors.text },
  desc: { ...Typography.body, textAlign: 'center', color: theme.colors.textSecondary },
}));
