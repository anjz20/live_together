import { ArrowLeft, Coffee, Gift, Heart, HeartHandshake, Sparkles } from 'lucide-react-native';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

const GIFTS = [
  { id: 'hug', title: 'Warm hug', icon: HeartHandshake, bg: '#FCEAF2', color: '#E65D8E' },
  { id: 'kiss', title: 'Sweet kiss', icon: Sparkles, bg: '#F2EAFF', color: '#7B3FE4' },
  { id: 'hearts', title: 'Floating hearts', icon: Heart, bg: '#F2EAFF', color: '#7B3FE4' },
  { id: 'coffee', title: 'Morning coffee', icon: Coffee, bg: '#FCEAF2', color: '#E65D8E' },
];

export const VirtualGiftsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const partnerName = useSelector((s: RootState) => s.couple.partner?.displayName) || 'Liam';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={[styles.iconBtn, Shadows.card]} onPress={() => navigation.goBack()}>
            <ArrowLeft size={18} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Virtual Gifts</Text>
          <View style={{ width: 38 }} />
        </View>

        <LinearGradient colors={['#FCEAF4', '#EAD9FF']} style={[styles.heroCard, Shadows.card]}>
          <View style={styles.heroIconCircle}>
            <Gift size={24} color="#7B3FE4" />
          </View>
          <Text style={[styles.heroTitle, { color: theme.colors.text }]}>Send a little warmth</Text>
          <Text style={[styles.heroSub, { color: theme.colors.textSecondary }]}>
            Tap any gift to send an instant romantic notification to {partnerName}.
          </Text>
        </LinearGradient>

        <View style={styles.grid}>
          {GIFTS.map((g) => {
            const Icon = g.icon;
            return (
              <TouchableOpacity
                key={g.id}
                style={[styles.giftCard, Shadows.card]}
                onPress={() => Alert.alert('Sent! ❤️', `You sent a ${g.title.toLowerCase()} to ${partnerName}!`)}
              >
                <View style={[styles.giftBadge, { backgroundColor: g.bg }]}>
                  <Icon size={22} color={g.color} />
                </View>
                <Text style={[styles.giftTitle, { color: theme.colors.text }]}>{g.title}</Text>
                <Text style={[styles.giftSub, { color: theme.colors.textSecondary }]}>Tap to send</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, gap: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  heroCard: { borderRadius: Radii.xl, padding: Spacing.lg, alignItems: 'center', gap: 8 },
  heroIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  heroTitle: { ...Typography.h2, fontSize: 20, fontWeight: '700' },
  heroSub: { ...Typography.caption, textAlign: 'center', lineHeight: 19, paddingHorizontal: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  giftCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: Radii.xl,
    paddingVertical: 22,
    paddingHorizontal: 14,
    alignItems: 'center',
    gap: 8,
  },
  giftBadge: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  giftTitle: { ...Typography.h3, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  giftSub: { ...Typography.caption, fontSize: 12 },
});
