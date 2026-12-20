import React, { useEffect, useState } from 'react';
import { ImageBackground, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { DailyQuestionCard } from '../../components/home/DailyQuestionCard';
import { HomeHeader } from '../../components/home/HomeHeader';
import { OurLittleWorldSection } from '../../components/home/OurLittleWorldSection';
import { QuickActionsRow } from '../../components/home/QuickActionsRow';
import { TogetherCounterCard } from '../../components/home/TogetherCounterCard';
import { api } from '../../services/api';
import { RootState } from '../../store';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning ♡';
  if (hour < 18) return 'Good afternoon ♡';
  return 'Good evening ♡';
}

function getDaysUntil(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const next = new Date(now.getFullYear(), target.getMonth(), target.getDate());
  if (next < now) next.setFullYear(now.getFullYear() + 1);
  return Math.ceil((next.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const couple = useSelector((s: RootState) => s.couple);
  const user = useSelector((s: RootState) => s.auth.user);
  const [dailyQuestion, setDailyQuestion] = useState<string>('What is your favourite memory of us?');
  const [partnerAnswered, setPartnerAnswered] = useState<boolean>(false);
  const [recentMemoryTitle, setRecentMemoryTitle] = useState<string>('Add your first memory');
  const [bucketStats, setBucketStats] = useState({ done: 0, total: 0, next: 'Add a shared dream' });

  useEffect(() => {
    api
      .get('/relationship/daily-question')
      .then((res) => {
        const today = res.data.data?.today;
        if (today?.question) setDailyQuestion(today.question);
        const answers = today?.answers || [];
        setPartnerAnswered(answers.some((a: any) => a.userId !== user?.id));
      })
      .catch(() => {});

    api
      .get('/memories')
      .then((res) => {
        const list = res.data.data || [];
        if (list.length > 0 && list[0]?.title) setRecentMemoryTitle(list[0].title);
      })
      .catch(() => {});

    api
      .get('/relationship/bucket-list')
      .then((res) => {
        const list = res.data.data || [];
        const done = list.filter((i: any) => i.completed).length;
        const nextItem = list.find((i: any) => !i.completed);
        setBucketStats({
          done,
          total: list.length,
          next: nextItem ? `Next: ${nextItem.title}` : 'All dreams completed!',
        });
      })
      .catch(() => {});
  }, [user?.id]);

  const daysTogether = couple.relationshipStartDate
    ? Math.max(1, Math.floor((Date.now() - new Date(couple.relationshipStartDate).getTime()) / (1000 * 60 * 60 * 24)))
    : 1;

  const daysToAnniversary = getDaysUntil(couple.anniversaryDate);
  const partnerName = couple.partner?.displayName || 'Partner';
  const partnerStatus = couple.partner?.isOnline ? 'online' : 'offline';

  return (
    <ImageBackground source={require('../../assets/home-bg.jpg')} style={styles.container} resizeMode="cover">
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <HomeHeader
            greeting={getGreeting()}
            partnerName={partnerName}
            partnerStatus={partnerStatus}
            isOnline={Boolean(couple.partner?.isOnline)}
            userName={user?.displayName || 'Me'}
            onOpenSettings={() => navigation.navigate('Settings')}
          />
          <TogetherCounterCard daysTogether={daysTogether} daysToAnniversary={daysToAnniversary} />
          <QuickActionsRow onNavigate={(tab) => navigation.navigate(tab)} />
          <DailyQuestionCard
            question={dailyQuestion}
            partnerName={partnerName}
            partnerAnswered={partnerAnswered}
            onAnswer={() => navigation.navigate('DailyQuestions')}
          />
          <OurLittleWorldSection
            recentMemoryTitle={recentMemoryTitle}
            bucketDone={bucketStats.done}
            bucketTotal={bucketStats.total}
            nextBucketTitle={bucketStats.next}
            onNavigate={(screen) => navigation.navigate(screen)}
          />
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 120, gap: 28 },
});
