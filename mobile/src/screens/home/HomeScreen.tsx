import {
  Bell,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronRight,
  Film,
  Gamepad2,
  MessageCircle,
  Music,
  Sparkles,
  Trophy,
  Video,
} from 'lucide-react-native';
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
  if (hour < 12) return 'Good morning ♡';
  if (hour < 18) return 'Good afternoon ♡';
  return 'Good evening ♡';
}

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const couple = useSelector((s: RootState) => s.couple);
  const user = useSelector((s: RootState) => s.auth.user);
  const [dailyQuestion, setDailyQuestion] = useState<string>('What is your favourite memory of us?');

  useEffect(() => {
    api
      .get('/relationship/daily-question')
      .then((res) => setDailyQuestion(res.data.data?.today?.question || 'What is your favourite memory of us?'))
      .catch(() => {});
  }, []);

  const daysTogether = couple.relationshipStartDate
    ? Math.max(1, Math.floor((Date.now() - new Date(couple.relationshipStartDate).getTime()) / (1000 * 60 * 60 * 24)))
    : 245;

  const partnerName = couple.partner?.displayName || 'Liam';
  const partnerStatus = couple.partner?.isOnline !== false ? 'online' : 'offline';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FDF9FC' }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.partnerRow}>
            <PartnerAvatar name={partnerName} isOnline={couple.partner?.isOnline ?? true} />
            <View>
              <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>{getGreeting()}</Text>
              <Text style={[styles.partnerName, { color: theme.colors.text }]}>
                {partnerName} is {partnerStatus}
              </Text>
            </View>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={[styles.iconBtn, { backgroundColor: '#FFFFFF' }, Shadows.card]} onPress={() => {}}>
              <Bell color={theme.colors.text} size={20} />
              <View style={styles.bellDot} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
              <PartnerAvatar name={user?.displayName || 'Me'} size={40} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Relationship Counter */}
        <LinearGradient
          colors={['#FFF2F8', '#F4E8FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.counterCard, Shadows.card]}
        >
          <View style={styles.counterTopRow}>
            <Text style={[styles.counterLabel, { color: theme.colors.textSecondary }]}>Together for</Text>
            <View style={styles.anniversaryPill}>
              <Calendar size={13} color="#7B3FE4" />
              <Text style={styles.anniversaryText}>12 days to anniversary</Text>
            </View>
          </View>
          <View style={styles.daysRow}>
            <Text style={[styles.daysNumber, { color: theme.colors.text }]}>{daysTogether} Days</Text>
            <Sparkles size={20} color="#E65D8E" />
          </View>
          <Text style={[styles.counterSub, { color: theme.colors.textSecondary }]}>
            Every day is another beautiful memory.
          </Text>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.quickRow}>
          {[
            { label: 'Chat', icon: MessageCircle, tab: 'Chat', bg: '#FCEAF2', color: '#E65D8E' },
            { label: 'Call', icon: Video, tab: 'Together', bg: '#F2EAFF', color: '#7B3FE4' },
            { label: 'Games', icon: Gamepad2, tab: 'Play', bg: '#F2EAFF', color: '#7B3FE4' },
            { label: 'Music', icon: Music, tab: 'Together', bg: '#FCEAF2', color: '#E65D8E' },
            { label: 'Movie', icon: Film, tab: 'Together', bg: '#F2EAFF', color: '#7B3FE4' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.label}
                style={[styles.quickItem, { backgroundColor: '#FFFFFF' }, Shadows.card]}
                onPress={() => navigation.navigate(item.tab)}
              >
                <View style={[styles.quickIconBox, { backgroundColor: item.bg }]}>
                  <Icon color={item.color} size={20} />
                </View>
                <Text style={[styles.quickLabel, { color: theme.colors.text }]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Daily Love Question */}
        <View style={[styles.card, { backgroundColor: '#FFFFFF' }, Shadows.card]}>
          <View style={styles.questionHeader}>
            <View style={styles.questionTitleRow}>
              <View style={styles.sparkleBadge}>
                <Sparkles color="#7B3FE4" size={16} />
              </View>
              <Text style={[styles.questionCardTitle, { color: theme.colors.text }]}>Daily Love Question</Text>
            </View>
            <Text style={[styles.todayTag, { color: theme.colors.textSecondary }]}>Today</Text>
          </View>
          <Text style={[styles.questionText, { color: theme.colors.text }]}>{dailyQuestion}</Text>
          <View style={styles.questionFooter}>
            <Text style={[styles.answeredMeta, { color: theme.colors.textSecondary }]}>
              {partnerName} answered 18m ago
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Memories')}>
              <LinearGradient
                colors={[BrandColors.deepPurple, BrandColors.primaryRose]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.answerBtn}
              >
                <Text style={styles.answerBtnText}>Answer together</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Today's Activity */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Today's activity</Text>
        <View style={styles.activityList}>
          <TouchableOpacity
            style={[styles.activityCard, { backgroundColor: '#FFFFFF' }, Shadows.card]}
            onPress={() => navigation.navigate('Memories')}
          >
            <View style={[styles.activityIcon, { backgroundColor: '#FCEAF2' }]}>
              <Camera size={18} color="#E65D8E" />
            </View>
            <View style={styles.activityText}>
              <Text style={[styles.activityTitle, { color: theme.colors.text }]}>Share a sunset photo</Text>
              <Text style={[styles.activitySub, { color: theme.colors.textSecondary }]}>Today's couple challenge</Text>
            </View>
            <ChevronRight size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.activityCard, { backgroundColor: '#FFFFFF' }, Shadows.card]}
            onPress={() => navigation.navigate('Together')}
          >
            <View style={[styles.activityIcon, { backgroundColor: '#F2EAFF' }]}>
              <Film size={18} color="#7B3FE4" />
            </View>
            <View style={styles.activityText}>
              <Text style={[styles.activityTitle, { color: theme.colors.text }]}>Past Lives — 9:00 PM</Text>
              <Text style={[styles.activitySub, { color: theme.colors.textSecondary }]}>Upcoming movie night</Text>
            </View>
            <Text style={styles.in2h}>In 2h</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.activityCard, { backgroundColor: '#FFFFFF' }, Shadows.card]}
            onPress={() => navigation.navigate('Play')}
          >
            <View style={[styles.activityIcon, { backgroundColor: '#F2EAFF' }]}>
              <Trophy size={18} color="#7B3FE4" />
            </View>
            <View style={styles.activityText}>
              <Text style={[styles.activityTitle, { color: theme.colors.text }]}>Who Knows Whom Better?</Text>
              <Text style={[styles.activitySub, { color: theme.colors.textSecondary }]}>Recently played • 8/10 match</Text>
            </View>
            <ChevronRight size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Our Little World */}
        <View style={styles.worldHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 0 }]}>Our little world</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Memories')}>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.worldGrid}>
          <TouchableOpacity
            style={[styles.worldCard, { backgroundColor: '#FFFFFF' }, Shadows.card]}
            onPress={() => navigation.navigate('Memories')}
          >
            <LinearGradient colors={['#FBE8F0', '#EADCF8']} style={styles.memoryPreview}>
              <Camera size={24} color="#7B3FE4" />
            </LinearGradient>
            <Text style={[styles.worldTitle, { color: theme.colors.text }]}>Balcony mornings</Text>
            <Text style={[styles.worldSub, { color: theme.colors.textSecondary }]}>Recent memory</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.worldCard, { backgroundColor: '#FFFFFF' }, Shadows.card]}
            onPress={() => navigation.navigate('Together')}
          >
            <View style={styles.bucketTop}>
              <View style={[styles.bucketIcon, { backgroundColor: '#FCEAF2' }]}>
                <CheckCircle2 size={18} color="#E65D8E" />
              </View>
              <Text style={styles.bucketCount}>3 / 12</Text>
            </View>
            <Text style={[styles.worldTitle, { color: theme.colors.text, marginTop: 22 }]}>Bucket list</Text>
            <Text style={[styles.worldSub, { color: theme.colors.textSecondary }]}>Next: Kyoto cherry blossoms</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, paddingBottom: 110, gap: Spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  partnerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { ...Typography.caption, fontSize: 13 },
  partnerName: { ...Typography.h3, fontSize: 17, fontWeight: '700' },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  bellDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#E65D8E',
  },
  counterCard: { borderRadius: Radii.xl, padding: Spacing.lg },
  counterTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  counterLabel: { ...Typography.caption, fontSize: 13, fontWeight: '600' },
  anniversaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  anniversaryText: { fontSize: 12, fontWeight: '600', color: '#4A3B52' },
  daysRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  daysNumber: { ...Typography.h1, fontSize: 32, fontWeight: '800' },
  counterSub: { ...Typography.caption, marginTop: 4, fontSize: 13 },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  quickItem: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: Radii.lg, gap: 6 },
  quickIconBox: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { ...Typography.caption, fontWeight: '600', fontSize: 12 },
  card: { borderRadius: Radii.xl, padding: Spacing.lg },
  questionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  questionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sparkleBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F2EAFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionCardTitle: { ...Typography.h3, fontSize: 16, fontWeight: '700' },
  todayTag: { ...Typography.caption, fontSize: 12 },
  questionText: { ...Typography.body, fontSize: 16, marginTop: 12, lineHeight: 22 },
  questionFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  answeredMeta: { ...Typography.caption, fontSize: 12 },
  answerBtn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: Radii.pill },
  answerBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  sectionTitle: { ...Typography.h3, fontSize: 17, fontWeight: '700', marginTop: 4 },
  activityList: { gap: 10 },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: Radii.lg,
    gap: 12,
  },
  activityIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  activityText: { flex: 1 },
  activityTitle: { ...Typography.body, fontWeight: '700', fontSize: 14 },
  activitySub: { ...Typography.caption, fontSize: 12, marginTop: 2 },
  in2h: { color: '#7B3FE4', fontWeight: '700', fontSize: 12 },
  worldHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  viewAll: { color: '#7B3FE4', fontWeight: '600', fontSize: 13 },
  worldGrid: { flexDirection: 'row', gap: 12 },
  worldCard: { flex: 1, borderRadius: Radii.lg, padding: 12 },
  memoryPreview: { height: 76, borderRadius: Radii.md, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  bucketTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bucketIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  bucketCount: { color: '#7B3FE4', fontWeight: '700', fontSize: 12 },
  worldTitle: { ...Typography.body, fontWeight: '700', fontSize: 14 },
  worldSub: { ...Typography.caption, fontSize: 12, marginTop: 2 },
});
