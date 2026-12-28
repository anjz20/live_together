import { useIsFocused } from '@react-navigation/native';
import { Phone, Video } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { DailyQuestionCard } from '../../components/home/DailyQuestionCard';
import { HappeningNow } from '../../components/home/HappeningNow';
import { HomeHeader } from '../../components/home/HomeHeader';
import { OurLittleWorldSection } from '../../components/home/OurLittleWorldSection';
import { QuickAction, QuickActionsRow } from '../../components/home/QuickActionsRow';
import { TogetherCounterCard } from '../../components/home/TogetherCounterCard';
import { GradientButton } from '../../components/ui/GradientButton';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { Screen } from '../../components/ui/Screen';
import { Sheet } from '../../components/ui/Sheet';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { useCouple } from '../../hooks/useCouple';
import { useResource } from '../../hooks/useResource';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { startCall } from '../../services/calls';
import { toast } from '../../services/toast';
import { CallType } from '../../store/callSlice';
import { useTheme } from '../../theme/ThemeProvider';
import { BucketItem, DailyQuestionData, Letter, Memory } from '../../types/keepsakes';
import { daysSince, daysUntilNext } from '../../utils/dates';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return 'Still up?';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const focused = useIsFocused();
  const { me, partner, isPreview, connection } = useCouple();
  const dates = useAppSelector((s) => s.couple);
  const [calling, setCalling] = useState(false);

  const question = useResource<DailyQuestionData | null>('/relationship/daily-question', null);
  const memories = useResource<Memory[]>('/memories', []);
  const bucket = useResource<BucketItem[]>('/relationship/bucket-list', []);
  const letters = useResource<Letter[]>('/relationship/letters', []);
  const notifications = useResource<{ isRead: boolean }[]>('/notifications', []);

  const { reload: reloadQuestion } = question;
  const { reload: reloadMemories } = memories;
  const { reload: reloadBucket } = bucket;
  const { reload: reloadLetters } = letters;
  const { reload: reloadNotifications } = notifications;
  const reloadAll = useCallback(
    () => Promise.all([reloadQuestion(), reloadMemories(), reloadBucket(), reloadLetters(), reloadNotifications()]),
    [reloadBucket, reloadLetters, reloadMemories, reloadNotifications, reloadQuestion],
  );
  // Coming back from a page where something was just added.
  useEffect(() => {
    if (focused) reloadAll();
  }, [focused, reloadAll]);
  useSocketEvent('relationship:updated', () => void reloadAll());
  useSocketEvent('gift:received', () => void reloadNotifications());
  useSocketEvent('game:invite-received', () => void reloadNotifications());

  const [refreshing, setRefreshing] = useState(false);
  const refresh = async () => {
    setRefreshing(true);
    await reloadAll();
    setRefreshing(false);
  };

  const act = (action: QuickAction) => {
    switch (action) {
      case 'chat':
        return navigation.navigate('Chat');
      case 'games':
        return navigation.navigate('Play');
      case 'watch':
        return navigation.navigate('Together', { mode: 'video' });
      case 'listen':
        return navigation.navigate('Together', { mode: 'song' });
      case 'gift':
        return navigation.navigate('VirtualGifts');
      case 'call':
        if (connection !== 'connected') return toast(isPreview ? 'Sign in with your partner to call them' : 'You are offline right now');
        return setCalling(true);
    }
  };
  const ring = (type: CallType) => {
    setCalling(false);
    startCall(dispatch, type);
  };

  const today = question.data?.today;
  const answeredBy = (id: string) => Boolean(today?.answers.some((item) => item.userId === id));
  const done = bucket.data.filter((item) => item.completed).length;

  return (
    <Screen
      tabbed
      gap={22}
      onRefresh={refresh}
      refreshing={refreshing}
      header={
        <HomeHeader
          greeting={greeting()}
          name={me.name}
          avatarUrl={me.avatarUrl}
          unread={notifications.data.filter((item) => !item.isRead).length}
          onOpenNotifications={() => navigation.navigate('Notifications')}
          onOpenSettings={() => navigation.navigate('Settings')}
        />
      }
    >
      <TogetherCounterCard
        daysTogether={daysSince(dates.relationshipStartDate)}
        daysToAnniversary={daysUntilNext(dates.anniversaryDate ?? dates.relationshipStartDate)}
        onSetDates={() => navigation.navigate('Settings')}
      />
      <QuickActionsRow onAction={act} />
      <HappeningNow onNavigate={(screen, params) => navigation.navigate(screen, params)} />
      {today ? (
        <DailyQuestionCard
          question={today.question}
          me={me}
          partner={partner}
          iAnswered={answeredBy(me.id)}
          partnerAnswered={answeredBy(partner.id)}
          onOpen={() => navigation.navigate('DailyQuestions')}
        />
      ) : question.loading ? (
        <LoadingSkeleton height={170} radius={24} />
      ) : null}
      <OurLittleWorldSection
        memory={memories.data[0] ?? null}
        bucketDone={done}
        bucketTotal={bucket.data.length}
        nextDream={bucket.data.find((item) => !item.completed)?.title ?? null}
        sealedLetters={letters.data.filter((letter) => letter.recipientId === me.id && !letter.isOpened).length}
        onNavigate={(screen) => navigation.navigate(screen)}
      />

      <Sheet visible={calling} title={`Call ${partner.name}`} onClose={() => setCalling(false)}>
        <GradientButton title="Voice call" icon={<Phone size={17} color={theme.colors.white} />} onPress={() => ring('audio')} />
        <GradientButton title="Video call" variant="soft" icon={<Video size={17} color={theme.colors.violetInk} />} onPress={() => ring('video')} />
      </Sheet>
    </Screen>
  );
};
