import { useIsFocused } from '@react-navigation/native';
import { Phone, Video } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl, StatusBar, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { DailyQuestion } from '../../components/home/DailyQuestion';
import { HappeningNow } from '../../components/home/HappeningNow';
import { HomeHero } from '../../components/home/HomeHero';
import { Keepsake, KeepsakeList } from '../../components/home/KeepsakeList';
import { QuickAction, QuickActionsRow } from '../../components/home/QuickActionsRow';
import { RecentPhotos } from '../../components/home/RecentPhotos';
import { GradientButton } from '../../components/ui/GradientButton';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { Sheet } from '../../components/ui/Sheet';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { useCouple } from '../../hooks/useCouple';
import { useLayout } from '../../hooks/useLayout';
import { useResource } from '../../hooks/useResource';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { startCall } from '../../services/calls';
import { toast } from '../../services/toast';
import { CallType } from '../../store/callSlice';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { AppNotification, BucketItem, DailyQuestionData, Letter, Memory } from '../../types/keepsakes';
import { daysSince, daysUntilNext, timeAgo } from '../../utils/dates';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return 'Still up,';
  if (hour < 12) return 'Good morning,';
  if (hour < 18) return 'Good afternoon,';
  return 'Good evening,';
}

/** Everything below the greeting comes from the couple's account or the live connection. */
export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const focused = useIsFocused();
  const { height, insets, gutter, maxContentWidth, tabBarSpace } = useLayout();
  const { me, partner, isPreview, connection } = useCouple();
  const dates = useAppSelector((s) => s.couple);
  const [calling, setCalling] = useState(false);
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const question = useResource<DailyQuestionData | null>('/relationship/daily-question', null);
  const memories = useResource<Memory[]>('/memories', []);
  const bucket = useResource<BucketItem[]>('/relationship/bucket-list', []);
  const letters = useResource<Letter[]>('/relationship/letters', []);
  const notifications = useResource<AppNotification[]>('/notifications', []);
  const { reload: reloadQuestion } = question;
  const { reload: reloadMemories } = memories;
  const { reload: reloadBucket } = bucket;
  const { reload: reloadLetters } = letters;
  const { reload: reloadNotifications } = notifications;
  const reloadAll = useCallback(
    () => Promise.all([reloadQuestion(), reloadMemories(), reloadBucket(), reloadLetters(), reloadNotifications()]),
    [reloadBucket, reloadLetters, reloadMemories, reloadNotifications, reloadQuestion],
  );

  // Coming back from a page where something was just added. The first load has already happened.
  const away = useRef(false);
  useEffect(() => {
    if (!focused) away.current = true;
    else if (away.current) reloadAll();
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

  const photos = useMemo(() => memories.data.filter((memory) => memory.imageUrl), [memories.data]);
  // A different one of your photos each day.
  const photo = photos.length > 0 ? photos[Math.floor(Date.now() / 86_400_000) % photos.length] : null;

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
  const nextDream = bucket.data.find((item) => !item.completed);
  const sealed = letters.data.filter((letter) => letter.recipientId === me.id && !letter.isOpened).length;
  const lastGift = notifications.data.find((item) => item.type === 'gift');

  const keepsakes: Keepsake[] = [
    {
      key: 'bucket',
      title: 'Bucket list',
      detail: nextDream ? `Next, ${nextDream.title}` : bucket.data.length ? 'Every one of them done' : 'Write down the first thing you want to do together',
      value: bucket.data.length ? `${done} of ${bucket.data.length}` : undefined,
      progress: bucket.data.length ? done / bucket.data.length : undefined,
      onPress: () => navigation.navigate('BucketList'),
    },
    {
      key: 'letters',
      title: 'Letters',
      detail: sealed ? `${sealed === 1 ? 'One is' : `${sealed} are`} waiting for you to open` : letters.data.length ? 'Nothing sealed for you right now' : `Write ${partner.name} one for later`,
      value: letters.data.length ? String(letters.data.length) : undefined,
      onPress: () => navigation.navigate('OpenWhenLetters'),
    },
    {
      key: 'gifts',
      title: 'Gifts',
      detail: lastGift ? `${lastGift.title}, ${timeAgo(lastGift.createdAt)}` : `Send ${partner.name} a small surprise`,
      onPress: () => navigation.navigate('VirtualGifts'),
    },
  ];
  if (!memories.loading && photos.length === 0) {
    keepsakes.unshift({ key: 'memories', title: 'Memories', detail: 'Your first photo will show here', onPress: () => navigation.navigate('Memories') });
  }

  return (
    <View style={styles.page}>
      {focused && <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />}
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarSpace + 8 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} progressViewOffset={insets.top + 20} tintColor="#FFFFFF" colors={[theme.colors.primary]} />}
      >
        <HomeHero
          height={Math.min(Math.max(height * 0.56, 400), 560)}
          scrollY={scrollY}
          greeting={greeting()}
          photo={photo}
          loading={memories.loading}
          daysTogether={daysSince(dates.relationshipStartDate)}
          daysToAnniversary={daysUntilNext(dates.anniversaryDate ?? dates.relationshipStartDate)}
          unread={notifications.data.filter((item) => !item.isRead).length}
          onOpenPhoto={() => navigation.navigate('Memories', photo ? { open: photo._id } : { add: true })}
          onOpenDates={() => navigation.navigate('Settings')}
          onOpenNotifications={() => navigation.navigate('Notifications')}
          onOpenSettings={() => navigation.navigate('Settings')}
        />
        <View style={styles.sheet}>
          <View style={[styles.column, { maxWidth: maxContentWidth, paddingHorizontal: gutter + 2 }]}>
            <QuickActionsRow onAction={act} />
            <HappeningNow onNavigate={(screen, params) => navigation.navigate(screen, params)} />
            {today ? (
              <DailyQuestion question={today.question} partnerName={partner.name} iAnswered={answeredBy(me.id)} partnerAnswered={answeredBy(partner.id)} onOpen={() => navigation.navigate('DailyQuestions')} />
            ) : question.loading ? (
              <View style={styles.loading}>
                <LoadingSkeleton width={110} height={13} />
                <LoadingSkeleton height={26} />
                <LoadingSkeleton width="70%" height={26} />
              </View>
            ) : null}
            {photos.length > 0 && <RecentPhotos photos={photos.slice(0, 8)} onOpen={(id) => navigation.navigate('Memories', id ? { open: id } : undefined)} />}
            <KeepsakeList items={keepsakes} />
          </View>
        </View>
      </Animated.ScrollView>

      <Sheet visible={calling} title={`Call ${partner.name}`} onClose={() => setCalling(false)}>
        <GradientButton title="Voice call" icon={<Phone size={17} color={theme.colors.white} />} onPress={() => ring('audio')} />
        <GradientButton title="Video call" variant="soft" icon={<Video size={17} color={theme.colors.violetInk} />} onPress={() => ring('video')} />
      </Sheet>
    </View>
  );
};

const useStyles = createStyles((theme) => {
  const page = theme.isDark ? '#1F1228' : '#FBF6F2';
  return {
    page: { flex: 1, backgroundColor: page },
    sheet: { marginTop: -28, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: page, paddingTop: 20 },
    column: { width: '100%', alignSelf: 'center', gap: 34 },
    loading: { gap: 10 },
  };
});
