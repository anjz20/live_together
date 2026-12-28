import { X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { useCouple } from '../../hooks/useCouple';
import { useCurrentRoute } from '../../hooks/useCurrentRoute';
import { useLayout } from '../../hooks/useLayout';
import { useSocketEvent } from '../../hooks/useSocketEvent';
import { openScreen } from '../../navigation/navigationRef';
import { haptic } from '../../services/haptics';
import { request } from '../../services/socket';
import { toast } from '../../services/toast';
import { snoozeInvite, upsertGame } from '../../store/gamesSlice';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';
import { GameSession, GameType } from '../../types/realtime';
import { GameArt } from '../games/art/GameArt';
import { GAMES } from '../games/gameCatalog';
import { GradientButton } from '../ui/GradientButton';
import { IconButton } from '../ui/IconButton';

/** Your partner is already in, and you are somewhere else in the app. */
interface Nudge {
  gameType: GameType;
  text: string;
}

/** A live tap on the shoulder, on whatever screen you are. */
export const GameInviteHost: React.FC = () => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { insets, gutter, maxContentWidth } = useLayout();
  const dispatch = useAppDispatch();
  const route = useCurrentRoute();
  const { me, partner, live } = useCouple();
  const snoozed = useAppSelector((s) => s.games.snoozedInvites);
  const [nudge, setNudge] = useState<Nudge | null>(null);
  const popUps = useAppSelector((s) => s.auth.user?.preferences?.notifications?.games !== false);
  const [busy, setBusy] = useState(false);

  useSocketEvent<{ session: GameSession }>('game:invite-accepted', ({ session }) => {
    if (session.invitedBy === me.id && GAMES[session.gameType].route !== route) {
      haptic('heartbeat');
      setNudge({ gameType: session.gameType, text: `${partner.name} said yes` });
    }
  });
  useSocketEvent<{ gameType: GameType }>('game:rematch-requested', ({ gameType }) => {
    if (GAMES[gameType].route !== route) setNudge({ gameType, text: `${partner.name} wants a rematch` });
  });
  useEffect(() => {
    if (nudge && GAMES[nudge.gameType].route === route) setNudge(null);
  }, [nudge, route]);

  const invite = live?.games.find(
    (game) => game.status === 'pending' && game.invitedBy !== me.id && !snoozed.includes(game.sessionId) && GAMES[game.gameType].route !== route,
  );
  const gameType = invite?.gameType ?? nudge?.gameType;
  // Turned off in settings: the invitation still waits on the games page.
  if (!gameType || !popUps) return null;
  const info = GAMES[gameType];

  const accept = async () => {
    if (!invite) {
      setNudge(null);
      return openScreen(info.route);
    }
    setBusy(true);
    const ack = await request('game:invite-accept', { sessionId: invite.sessionId });
    setBusy(false);
    if (!ack.success) return toast(ack.error ?? 'That invitation is gone', 'error');
    haptic('success');
    dispatch(upsertGame(ack.session));
    openScreen(info.route);
  };

  return (
    <Animated.View
      key={invite?.sessionId ?? nudge?.text}
      entering={FadeInUp.duration(260)}
      exiting={FadeOutUp.duration(180)}
      accessibilityLiveRegion="assertive"
      style={[styles.wrap, { top: insets.top + 10, paddingHorizontal: gutter }]}
      pointerEvents="box-none"
    >
      <View style={[styles.card, { maxWidth: maxContentWidth - gutter * 2 }]}>
        <View style={styles.row}>
          <View style={[styles.art, { backgroundColor: info.surface[theme.isDark ? 1 : 0] }]}>
            <GameArt type={gameType} width={64} />
          </View>
          <View style={styles.words}>
            <Text style={styles.eyebrow} numberOfLines={1}>
              {invite ? `${partner.name} wants to play` : nudge?.text}
            </Text>
            <Text style={styles.title} numberOfLines={2}>
              {info.title}
            </Text>
          </View>
          <IconButton label="Answer later" size={34} tinted onPress={() => (invite ? dispatch(snoozeInvite(invite.sessionId)) : setNudge(null))}>
            <X size={16} color={theme.colors.violetInk} />
          </IconButton>
        </View>
        <View style={styles.actions}>
          {invite && (
            <GradientButton title="Not now" variant="soft" size="sm" style={styles.button} onPress={() => request('game:invite-reject', { sessionId: invite.sessionId })} />
          )}
          <GradientButton title={invite ? 'Play together' : 'Join now'} size="sm" loading={busy} style={styles.button} onPress={accept} />
        </View>
      </View>
    </Animated.View>
  );
};

const useStyles = createStyles((theme) => ({
  wrap: { ...StyleSheet.absoluteFillObject, bottom: undefined, alignItems: 'center' },
  card: { width: '100%', borderRadius: Radii.xl, padding: 14, gap: 12, backgroundColor: theme.colors.card, ...Shadows.soft },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  art: { borderRadius: Radii.md, padding: 6 },
  words: { flex: 1 },
  eyebrow: { ...Typography.label, color: theme.colors.roseInk },
  title: { ...Typography.h2, color: theme.colors.text },
  actions: { flexDirection: 'row', gap: 10 },
  button: { flex: 1 },
}));
