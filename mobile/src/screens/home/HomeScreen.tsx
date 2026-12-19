import { Bell, Film, Gamepad2, Heart, MessageCircle, Music, Settings, Video } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { PartnerAvatar } from '../../components/ui/PartnerAvatar';
import { api } from '../../services/api';
import { RootState } from '../../store';
import { useTheme } from '../../theme/ThemeProvider';
import { BrandColors, Radii, Shadows, Spacing, Typography } from '../../theme/tokens';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning ❤️';
  if (hour < 18) return 'Good afternoon ❤️';
  return 'Good evening ❤️';
}

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const couple = useSelector((s: RootState) => s.couple);
  const [dailyQuestion, setDailyQuestion] = useState<string>('What is your favourite memory of us?');

  useEffect(() => {
    api
      .get('/relationship/daily-question')
      .then((res) => setDailyQuestion(res.data.data?.today?.question || 'What is your favourite memory of us?'))
      .catch(() => {});
  }, []);

  const daysTogether = couple.relationshipStartDate
    ? Math.max(1, Math.floor((Date.now() - new Date(couple.relationshipStartDate).getTime()) / (1000 * 60 * 60 * 24)))
    : 1;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.partnerRow}>
            <PartnerAvatar name={couple.partner?.displayName} isOnline={couple.partner?.isOnline} />
            <View>
              <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>{getGreeting()}</Text>
              <Text style={[styles.partnerName, { color: theme.colors.text }]}>
                {couple.partner?.displayName || 'My Partner'}
              </Text>
            </View>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={[styles.iconBtn, { backgroundColor: theme.colors.card }]} onPress={() => {}}>
              <Bell color={theme.colors.text} size={20} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: theme.colors.card }]}
              onPress={() => navigation.navigate('Settings')}
            >
              <Settings color={theme.colors.text} size={20} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Relationship Counter */}
        <LinearGradient
          colors={[BrandColors.primaryRose, BrandColors.deepPurple]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.counterCard, Shadows.soft]}
        >
          <Text style={styles.counterLabel}>Together for</Text>
          <Text style={styles.daysNumber}>{daysTogether} Days ❤️</Text>
          <Text style={styles.counterSub}>Every day is another beautiful memory.</Text>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.quickRow}>
          {[
            { label: 'Chat', icon: MessageCircle, tab: 'Chat' },
            { label: 'Video', icon: Video, tab: 'Together' },
            { label: 'Games', icon: Gamepad2, tab: 'Play' },
            { label: 'Music', icon: Music, tab: 'Together' },
            { label: 'Movie', icon: Film, tab: 'Together' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.label}
                style={[styles.quickItem, { backgroundColor: theme.colors.card }, Shadows.card]}
                onPress={() => navigation.navigate(item.tab)}
              >
                <View style={[styles.quickIconBox, { backgroundColor: theme.colors.blush }]}>
                  <Icon color={theme.colors.deepPurple} size={20} />
                </View>
                <Text style={[styles.quickLabel, { color: theme.colors.text }]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Daily Love Question */}
        <View style={[styles.card, { backgroundColor: theme.colors.card }, Shadows.card]}>
          <View style={styles.cardHeaderRow}>
            <Heart color={theme.colors.primary} size={16} fill={theme.colors.primary} />
            <Text style={[styles.cardTag, { color: theme.colors.primary }]}>DAILY LOVE QUESTION</Text>
          </View>
          <Text style={[styles.questionText, { color: theme.colors.text }]}>{dailyQuestion}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Memories')}>
            <Text style={{ color: theme.colors.accent, fontWeight: '700', marginTop: 10 }}>Answer Together →</Text>
          </TouchableOpacity>
        </View>

        {/* Today's Activity & Our Little World */}
        <View style={[styles.card, { backgroundColor: theme.colors.card }, Shadows.card]}>
          <Text style={[styles.cardTag, { color: theme.colors.textSecondary }]}>OUR LITTLE WORLD</Text>
          <Text style={[styles.worldItem, { color: theme.colors.text }]}>• Shared Bucket List & Goals</Text>
          <Text style={[styles.worldItem, { color: theme.colors.text }]}>• Open When Letters</Text>
          <Text style={[styles.worldItem, { color: theme.colors.text }]}>• Recent Memories & Movie Nights</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, gap: Spacing.md, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  partnerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { ...Typography.caption },
  partnerName: { ...Typography.h3 },
  headerIcons: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  counterCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 4,
  },
  counterLabel: { color: '#FBCFE8', fontSize: 13, fontWeight: '600' },
  daysNumber: { fontSize: 30, fontWeight: '800', color: '#fff' },
  counterSub: { color: '#FFF8FC', fontSize: 13, opacity: 0.9, marginTop: 2 },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  quickItem: {
    flex: 1,
    borderRadius: Radii.md,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 6,
  },
  quickIconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 11, fontWeight: '600' },
  card: { borderRadius: Radii.lg, padding: Spacing.md, gap: 6 },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardTag: { ...Typography.caption, letterSpacing: 0.8 },
  questionText: { ...Typography.body, fontWeight: '600', marginTop: 2 },
  worldItem: { ...Typography.body, fontSize: 14, marginTop: 2 },
});
