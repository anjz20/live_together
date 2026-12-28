import { Bell, CalendarHeart, Dices, Gift, LucideIcon, MessageCircle, Phone, UserRound } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GAMES } from '../../components/games/gameCatalog';
import { PressableScale } from '../../components/ui/PressableScale';
import { ResourceState } from '../../components/ui/ResourceState';
import { Screen } from '../../components/ui/Screen';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { useCouple } from '../../hooks/useCouple';
import { useResource } from '../../hooks/useResource';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { api } from '../../services/api';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';
import { AppNotification } from '../../types/keepsakes';
import { GameType } from '../../types/realtime';
import { timeAgo } from '../../utils/dates';

const ICONS: Record<AppNotification['type'], LucideIcon> = { message: MessageCircle, call: Phone, game: Dices, pairing: UserRound, anniversary: CalendarHeart, gift: Gift };

export const NotificationsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { partner } = useCouple();
  const { data, loading, error, reload, refresh, refreshing } = useResource<AppNotification[]>('/notifications', []);
  useSocketEvent('gift:received', () => void reload());
  useSocketEvent('game:invite-received', () => void reload());

  // Seen now, but still marked as new until this page is closed.
  const [fresh, setFresh] = useState<string[]>([]);
  const told = useRef(new Set<string>());
  useEffect(() => {
    const unread = data.filter((item) => !item.isRead && !told.current.has(item._id)).map((item) => item._id);
    if (unread.length === 0) return;
    unread.forEach((id) => told.current.add(id));
    setFresh((current) => [...current, ...unread]);
    api.post('/notifications/read-all').catch(() => {});
  }, [data]);

  const open = (item: AppNotification) => {
    if (item.type === 'gift') return navigation.navigate('VirtualGifts');
    if (item.type === 'message') return navigation.navigate('MainTabs', { screen: 'Chat' });
    const game = item.data?.gameType && GAMES[item.data.gameType as GameType];
    if (game) navigation.navigate(game.route);
  };

  return (
    <Screen header={<ScreenHeader title="Notifications" />} onRefresh={refresh} refreshing={refreshing}>
      <ResourceState
        loading={loading}
        error={error}
        onRetry={reload}
        isEmpty={data.length === 0}
        empty={{ title: 'All quiet', text: `Gifts and game invitations from ${partner.name} will be kept here.` }}
      >
        <View>
          {data.map((item, index) => {
            const Icon = ICONS[item.type] ?? Bell;
            const isNew = fresh.includes(item._id);
            return (
              <PressableScale key={item._id} scaleTo={0.99} onPress={() => open(item)} accessibilityLabel={`${isNew ? 'New. ' : ''}${item.title}. ${item.body}`} style={[styles.row, index > 0 && styles.divided]}>
                <Icon size={21} color={isNew ? theme.colors.roseInk : theme.colors.textSecondary} strokeWidth={1.7} />
                <View style={styles.flex}>
                  <Text style={[styles.title, isNew && styles.fresh]}>{item.title}</Text>
                  <Text style={styles.body}>{item.body}</Text>
                  <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
                </View>
                {isNew && <View style={styles.dot} />}
              </PressableScale>
            );
          })}
        </View>
      </ResourceState>
    </Screen>
  );
};

const useStyles = createStyles((theme) => ({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 16, paddingVertical: 16 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.hairline },
  title: { ...Typography.h3, fontWeight: '500', color: theme.colors.text },
  fresh: { fontWeight: '700' },
  body: { ...Typography.label, fontWeight: '400', color: theme.colors.textSecondary },
  time: { ...Typography.caption, fontWeight: '400', color: theme.colors.textSecondary, marginTop: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 7, backgroundColor: theme.colors.roseInk },
}));
