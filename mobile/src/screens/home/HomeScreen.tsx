import { Bell, Film, Gamepad2, Heart, MessageCircle, Music, Phone, Settings, Video } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { api } from '../../services/api';
import { RootState } from '../../store';
import { useTheme } from '../../theme/ThemeProvider';
import { BrandColors, Radii, Spacing, Typography } from '../../theme/tokens';

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const couple = useSelector((s: RootState) => s.couple);
  const [dailyQuestion, setDailyQuestion] = useState<string>('Loading today’s love question...');

  useEffect(() => {
    api
      .get('/relationship/daily-question')
      .then((res) => setDailyQuestion(res.data.data?.today?.question || 'What made you smile today?'))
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
            <View style={[styles.avatar, { backgroundColor: theme.colors.blush }]}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: theme.colors.deepPurple }}>
                {couple.partner?.displayName?.charAt(0) || '❤️'}
              </Text>
            </View>
            <View>
              <Text style={[styles.partnerName, { color: theme.colors.text }]}>
                {couple.partner?.displayName || 'My Partner'}
              </Text>
              <Text style={{ color: couple.partner?.isOnline ? theme.colors.success : theme.colors.textSecondary, fontSize: 12 }}>
                {couple.partner?.isOnline ? '● Online' : '○ Offline'}
              </Text>
            </View>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Notifications')}>
              <Bell color={theme.colors.text} size={22} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Settings')}>
              <Settings color={theme.colors.text} size={22} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Relationship Counter */}
        <LinearGradient
          colors={[BrandColors.primaryRose, BrandColors.deepPurple]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.counterCard}
        >
          <Heart color="#fff" size={28} fill="#fff" />
          <Text style={styles.daysNumber}>{daysTogether} Days Together</Text>
          <Text style={styles.counterSub}>Two hearts. One little universe.</Text>
        </LinearGradient>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {[
            { label: 'Chat', icon: MessageCircle, tab: 'Chat' },
            { label: 'Video Call', icon: Video, tab: 'Together' },
            { label: 'Play Games', icon: Gamepad2, tab: 'Play' },
            { label: 'Listen', icon: Music, tab: 'Together' },
            { label: 'Watch', icon: Film, tab: 'Together' },
            { label: 'Audio Call', icon: Phone, tab: 'Together' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.label}
                style={[styles.quickItem, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
                onPress={() => navigation.navigate(item.tab)}
              >
                <Icon color={theme.colors.primary} size={22} />
                <Text style={[styles.quickLabel, { color: theme.colors.text }]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Daily Love Question */}
        <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.cardTag, { color: theme.colors.primary }]}>DAILY LOVE QUESTION</Text>
          <Text style={[styles.questionText, { color: theme.colors.text }]}>{dailyQuestion}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Memories')}>
            <Text style={{ color: theme.colors.accent, fontWeight: '700', marginTop: 8 }}>Answer Together →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, gap: Spacing.md, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  partnerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  partnerName: { ...Typography.h3 },
  headerIcons: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 8 },
  counterCard: {
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 6,
  },
  daysNumber: { fontSize: 28, fontWeight: '800', color: '#fff', marginTop: 4 },
  counterSub: { color: '#FBCFE8', fontSize: 13, fontWeight: '500' },
  sectionTitle: { ...Typography.h3, marginTop: 4 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickItem: {
    width: '31%',
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 6,
  },
  quickLabel: { fontSize: 12, fontWeight: '600' },
  card: { borderRadius: Radii.lg, borderWidth: 1, padding: Spacing.md },
  cardTag: { ...Typography.caption, letterSpacing: 1, marginBottom: 6 },
  questionText: { ...Typography.body, fontWeight: '600' },
});
