import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInDown, ZoomIn } from 'react-native-reanimated';
import { GameController } from '../../hooks/useGameSession';
import { useLayout } from '../../hooks/useLayout';
import { haptic } from '../../services/haptics';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Shadows, Typography } from '../../theme/tokens';
import { HeartShape, RisingHearts } from '../ui/Hearts';
import { GameButton } from './GameButton';
import { PlayerAvatar } from './PlayerAvatar';
import { RematchButton } from './RematchButton';

/** Long enough to see the last move land. */
const REVEAL_MS = 1500;

interface Props {
  game: GameController;
  /** A line about how it went, for games that are played with each other rather than against. */
  summary?: string;
  onLeave: () => void;
}

export const GameResultModal: React.FC<Props> = ({ game, summary, onLeave }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { height, insets, maxContentWidth } = useLayout();
  const { session, me, partner } = game;
  const completed = session?.status === 'completed';
  const [visible, setVisible] = useState(false);
  const iWon = session?.winnerUserId === me.id;
  const celebrate = Boolean(session?.cooperative || iWon);

  useEffect(() => {
    if (!completed) return setVisible(false);
    const timer = setTimeout(() => {
      setVisible(true);
      haptic(celebrate ? 'success' : 'heartbeat');
    }, REVEAL_MS);
    return () => clearTimeout(timer);
  }, [celebrate, completed, session?._id]);

  if (!visible || !session) return null;

  const title = session.cooperative ? 'That was lovely' : session.isDraw ? 'A perfect tie' : iWon ? 'You won!' : `${partner.name} wins`;
  const line =
    summary ??
    (session.isDraw ? 'Too in sync to settle it.' : iWon ? `${partner.name} owes you a kiss.` : `You owe ${partner.name} a kiss.`);
  const series = session.series ?? {};
  const mine = series[me.id] ?? 0;
  const theirs = series[partner.id] ?? 0;

  return (
    <Animated.View entering={FadeIn.duration(220)} style={[StyleSheet.absoluteFill, styles.overlay]}>
      {celebrate && <RisingHearts count={20} travel={height * 0.85} />}
      <Animated.View
        entering={SlideInDown.springify().damping(17).stiffness(150)}
        accessibilityViewIsModal
        style={[styles.card, { maxWidth: maxContentWidth, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}
      >
        <View style={styles.faces}>
          <Animated.View entering={ZoomIn.delay(160).springify()} style={[styles.face, !session.cooperative && !session.isDraw && !iWon && styles.dimmed]}>
            <PlayerAvatar name={me.name} uri={me.avatarUrl} size={68} tone="violet" />
          </Animated.View>
          <Animated.View entering={ZoomIn.delay(320).springify()} style={styles.between}>
            <HeartShape size={30} color={theme.colors.primary} />
          </Animated.View>
          <Animated.View entering={ZoomIn.delay(240).springify()} style={[styles.face, !session.cooperative && !session.isDraw && iWon && styles.dimmed]}>
            <PlayerAvatar name={partner.name} uri={partner.avatarUrl} size={68} />
          </Animated.View>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.line}>{line}</Text>
        {mine + theirs > 0 && (
          <Text style={styles.series}>
            {me.name} {mine} · {theirs} {partner.name}
          </Text>
        )}
        <View style={styles.actions}>
          <RematchButton
            partnerName={partner.name}
            iVoted={session.rematchVotes.includes(me.id)}
            partnerVoted={session.rematchVotes.includes(partner.id)}
            onPress={game.rematch}
          />
          <GameButton title="Back to games" variant="ghost" onPress={onLeave} />
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const useStyles = createStyles((theme) => ({
  overlay: { justifyContent: 'flex-end', alignItems: 'center', backgroundColor: theme.colors.overlay },
  card: {
    width: '100%',
    alignItems: 'center',
    borderTopLeftRadius: Radii.xl + 8,
    borderTopRightRadius: Radii.xl + 8,
    paddingHorizontal: 22,
    paddingTop: 26,
    backgroundColor: theme.colors.card,
    ...Shadows.soft,
  },
  faces: { flexDirection: 'row', alignItems: 'center' },
  face: { opacity: 1 },
  dimmed: { opacity: 0.6 },
  between: { marginHorizontal: -8, zIndex: 1 },
  title: { ...Typography.display, fontSize: 30, lineHeight: 38, color: theme.colors.text, marginTop: 14, textAlign: 'center' },
  line: { ...Typography.body, color: theme.colors.textSecondary, textAlign: 'center' },
  series: { ...Typography.label, color: theme.colors.violetInk, marginTop: 8 },
  actions: { alignSelf: 'stretch', gap: 6, marginTop: 20 },
}));
