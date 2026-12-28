import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { GameController } from '../../hooks/useGameSession';
import { useLayout } from '../../hooks/useLayout';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Radii, Typography } from '../../theme/tokens';
import { LoadingSkeleton } from '../ui/LoadingSkeleton';
import { GameArt } from './art/GameArt';
import { GameButton } from './GameButton';
import { GameInfo } from './gameCatalog';
import { WaitingAnimation } from './WaitingAnimation';

/** Before the first move: inviting, waiting, or finding out it isn't happening tonight. */
export const GameLobby: React.FC<{ game: GameController; info: GameInfo; onLeave: () => void }> = ({ game, info, onLeave }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  const { contentWidth, isCompact } = useLayout();
  const { session, partner, connected, isPreview, problem } = game;
  const [, refresh] = useState(0);

  // The invitation lapses on its own. Nothing arrives to say so, so look at the clock.
  const expiresAt = session?.status === 'pending' && session.inviteExpiresAt ? new Date(session.inviteExpiresAt).getTime() : null;
  useEffect(() => {
    if (!expiresAt) return;
    const timer = setTimeout(() => refresh((n) => n + 1), Math.max(0, expiresAt - Date.now()) + 500);
    return () => clearTimeout(timer);
  }, [expiresAt]);
  const lapsed = session?.status === 'expired' || (expiresAt !== null && expiresAt <= Date.now());

  let title = `Inviting ${partner.name}…`;
  let text = '';
  let action: { label: string; run: () => void } | null = null;
  let waiting = false;

  if (isPreview) {
    title = 'Better with your partner';
    text = 'This is a preview. Sign in and connect with your partner to play for real.';
  } else if (problem) {
    title = 'That did not open';
    text = problem;
    action = { label: 'Try again', run: game.invite };
  } else if (!connected) {
    title = 'Reconnecting your little world.';
    text = 'Your invitation goes out as soon as you are back.';
  } else if (session?.status === 'declined') {
    title = `${partner.name} can't play right now`;
    text = 'Maybe later tonight. You can always ask again.';
    action = { label: 'Ask again', run: game.invite };
  } else if (lapsed) {
    title = 'No answer this time';
    text = `${partner.name} may be busy or asleep. The invitation has closed.`;
    action = { label: 'Invite again', run: game.invite };
  } else if (session?.status === 'abandoned') {
    title = session.endedBy === game.me.id ? 'You ended this game' : `${partner.name} ended this game`;
    text = 'Start a new one whenever you both feel like it.';
    action = { label: 'New game', run: game.invite };
  } else if (session?.status === 'pending') {
    waiting = true;
    title = partner.connection === 'online' ? `${partner.name} has your invitation` : 'Waiting for your partner.';
    text =
      partner.connection === 'online'
        ? 'It is on their screen now. The game starts the moment they accept.'
        : `${partner.name} isn't here yet. They will see your invitation if they open the app soon.`;
  } else {
    waiting = true;
  }

  return (
    <View style={styles.wrap}>
      <View style={[styles.art, { backgroundColor: info.surface[theme.isDark ? 1 : 0] }]}>
        <GameArt type={info.type} width={Math.min(contentWidth * (isCompact ? 0.46 : 0.58), 230)} />
      </View>
      <WaitingAnimation searching={waiting} />
      <View style={styles.words}>
        <Text style={styles.title}>{title}</Text>
        {text ? <Text style={styles.text}>{text}</Text> : waiting ? <LoadingSkeleton width={180} height={12} /> : null}
      </View>
      <View style={styles.how}>
        <Text style={styles.howTitle}>How to play</Text>
        <Text style={styles.howText}>{info.howTo}</Text>
      </View>
      <View style={styles.actions}>
        {action && <GameButton title={action.label} onPress={action.run} />}
        {session?.status === 'pending' && !lapsed && (
          <GameButton
            title="Cancel invitation"
            variant="soft"
            onPress={() => {
              game.cancelInvite();
              onLeave();
            }}
          />
        )}
        <GameButton title="Back to games" variant="ghost" onPress={onLeave} />
      </View>
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, paddingVertical: 8 },
  art: { borderRadius: Radii.xl + 6, paddingHorizontal: 26, paddingVertical: 20 },
  words: { alignItems: 'center', gap: 4, paddingHorizontal: 12 },
  title: { ...Typography.h2, textAlign: 'center', color: theme.colors.text },
  text: { ...Typography.body, textAlign: 'center', color: theme.colors.textSecondary },
  how: { alignSelf: 'stretch', borderRadius: Radii.lg, padding: 14, backgroundColor: theme.colors.glass, borderWidth: 1, borderColor: theme.colors.glassEdge },
  howTitle: { ...Typography.label, color: theme.colors.text, marginBottom: 2 },
  howText: { ...Typography.label, fontWeight: '500', color: theme.colors.textSecondary },
  actions: { alignSelf: 'stretch', gap: 6 },
}));
