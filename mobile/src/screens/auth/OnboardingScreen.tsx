import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientButton } from '../../components/ui/GradientButton';
import { TogetherLogo } from '../../components/ui/TogetherLogo';
import { useTheme } from '../../theme/ThemeProvider';
import { Spacing, Typography } from '../../theme/tokens';

const SLIDES = [
  {
    title: 'Distance means so little when someone means so much.',
    desc: 'Private real-time chat, voice notes, and crystal-clear video calls built just for the two of you.',
  },
  {
    title: 'Make every moment feel closer.',
    desc: 'Listen to music in sync, watch movies together, and play cozy multiplayer couple games.',
  },
  {
    title: 'Your own little universe, together.',
    desc: 'Save memories, write Open When letters, and count down to your next anniversary.',
  },
];

export const OnboardingScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { theme } = useTheme();
  const [index, setIndex] = useState(0);

  const next = () => {
    if (index < SLIDES.length - 1) setIndex(index + 1);
    else onDone();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.top}>
        <TouchableOpacity onPress={onDone}>
          <Text style={[styles.skip, { color: theme.colors.textSecondary }]}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.center}>
        <TogetherLogo size={92} />
        <Text style={[styles.title, { color: theme.colors.text }]}>{SLIDES[index].title}</Text>
        <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>{SLIDES[index].desc}</Text>
      </View>

      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                width: i === index ? 24 : 8,
                backgroundColor: i === index ? theme.colors.primary : theme.colors.border,
              },
            ]}
          />
        ))}
      </View>

      <GradientButton title={index === SLIDES.length - 1 ? 'Get Started' : 'Continue'} onPress={next} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.lg, justifyContent: 'space-between' },
  top: { alignItems: 'flex-end' },
  skip: { ...Typography.body, fontWeight: '600' },
  center: { alignItems: 'center', paddingHorizontal: Spacing.sm },
  title: { ...Typography.h1, fontSize: 25, textAlign: 'center', marginTop: Spacing.lg, lineHeight: 33 },
  desc: { ...Typography.body, textAlign: 'center', marginTop: Spacing.md },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { height: 8, borderRadius: 4 },
});
