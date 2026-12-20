import LinearGradient from 'react-native-linear-gradient';
import { Heart } from 'lucide-react-native';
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
    desc: 'Stay close across time zones with gentle daily check-ins, shared rituals, and a space built just for two.',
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
    <SafeAreaView style={[styles.container, { backgroundColor: '#FFFFFF' }]}>
      <View style={styles.header}>
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Heart size={16} color="#7B3FE4" />
          </View>
          <Text style={[styles.brandText, { color: theme.colors.text }]}>Together</Text>
        </View>
        <TouchableOpacity onPress={onDone}>
          <Text style={[styles.skip, { color: theme.colors.textSecondary }]}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.center}>
        <LinearGradient colors={['#FCEAF4', '#EAD9FF']} style={styles.heroFrame}>
          <LinearGradient colors={['#FDF6F2', '#F7EAF2']} style={styles.heroInner}>
            <TogetherLogo size={110} />
          </LinearGradient>
        </LinearGradient>

        <Text style={[styles.title, { color: theme.colors.text }]}>{SLIDES[index].title}</Text>
        <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>{SLIDES[index].desc}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  width: i === index ? 24 : 6,
                  backgroundColor: i === index ? '#7B3FE4' : '#D6C2F0',
                },
              ]}
            />
          ))}
        </View>

        <GradientButton
          title={index === SLIDES.length - 1 ? 'Get Started  →' : 'Continue  →'}
          onPress={next}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, justifyContent: 'space-between' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0E6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { ...Typography.h3, fontSize: 17, fontWeight: '700' },
  skip: { ...Typography.body, fontWeight: '500', fontSize: 14 },
  center: { alignItems: 'center', paddingHorizontal: Spacing.xs },
  heroFrame: {
    width: '100%',
    aspectRatio: 1.08,
    borderRadius: 28,
    padding: 14,
  },
  heroInner: {
    flex: 1,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...Typography.h1, fontSize: 25, textAlign: 'center', marginTop: Spacing.lg, lineHeight: 33 },
  desc: { ...Typography.body, textAlign: 'center', marginTop: Spacing.sm, lineHeight: 22, paddingHorizontal: Spacing.sm },
  footer: { gap: 18, paddingBottom: Spacing.xs },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  dot: { height: 6, borderRadius: 3 },
});
