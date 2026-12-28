import { useNavigation, usePreventRemove } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { GameController } from '../../hooks/useGameSession';
import { haptic } from '../../services/haptics';
import { createStyles } from '../../theme/createStyles';
import { Radii, Typography } from '../../theme/tokens';
import { GameType } from '../../types/realtime';
import { Screen } from '../ui/Screen';
import { Sheet } from '../ui/Sheet';
import { GAMES } from './gameCatalog';
import { GameExitModal } from './GameExitModal';
import { GameHeader } from './GameHeader';
import { GameLobby } from './GameLobby';
import { GameResultModal } from './GameResultModal';
import { PlayerCard } from './PlayerCard';
import { TimerRing } from './TimerRing';
import { TurnIndicator } from './TurnIndicator';

interface Props {
  type: GameType;
  game: GameController;
  subtitle?: string;
  /** What happens next, in this game's own words. */
  prompt: string;
  /** Overrides whose move it is, for games where that is not the whole story. */
  mine?: boolean;
  badges?: { me?: string; partner?: string };
  tones?: { me: 'rose' | 'violet'; partner: 'rose' | 'violet' };
  hideScores?: boolean;
  summary?: string;
  /** Games with a drag surface keep the page still. */
  scroll?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/** Everything around a board that is the same in every game: who is here, whose move, how long, how it ended. */
export const GameShell: React.FC<Props> = ({
  type, game, subtitle, prompt, mine, badges, tones = { me: 'violet', partner: 'rose' }, hideScores, summary, scroll = true, footer, children,
}) => {
  const styles = useStyles();
  const navigation = useNavigation();
  const info = GAMES[type];
  const { session, me, partner, connected, isMyMove, partnerIsHere } = game;
  const active = session?.status === 'active';
  const started = Boolean(session?.state) && (active || session?.status === 'completed');
  const [leaving, setLeaving] = useState<{ action: any } | null>(null);
  const [released, setReleased] = useState(false);
  const [help, setHelp] = useState(false);

  usePreventRemove(active && !released, ({ data }) => setLeaving({ action: data.action }));
  useEffect(() => {
    if (!released) return;
    if (leaving?.action) navigation.dispatch(leaving.action);
    else navigation.goBack();
    // Runs once the guard above has been lifted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [released]);

  const myTurn = mine ?? isMyMove;
  const wasMine = useRef(myTurn);
  useEffect(() => {
    if (myTurn && !wasMine.current) haptic('select');
    wasMine.current = myTurn;
  }, [myTurn]);

  const partnerMove = active && !hideScores && Boolean(session?.waitingOn.includes(partner.id));
  const pause = !active
    ? null
    : !connected
      ? 'Reconnecting your little world. Your game is safe.'
      : !partnerIsHere
        ? partner.connection === 'offline'
          ? `${partner.name} left for now. The clock is paused.`
          : partner.connection === 'reconnecting'
            ? `${partner.name} is reconnecting. The clock is paused.`
            : `${partner.name} stepped away from the game.`
        : null;

  return (
    <View style={styles.fill}>
      <Screen scroll={scroll} gap={12} header={<GameHeader title={info.title} subtitle={subtitle} onBack={navigation.goBack} onHelp={() => setHelp(true)} />} footer={started ? footer : undefined}>
        {started && session ? (
          <>
            <View style={styles.players}>
              <PlayerCard
                name={me.name}
                uri={me.avatarUrl}
                tone={tones.me}
                badge={badges?.me}
                score={hideScores ? undefined : session.scores[me.id] ?? 0}
                isActive={Boolean(active && session.waitingOn.includes(me.id))}
              />
              {session.timer ? <TimerRing timer={session.timer} /> : <View style={styles.gap} />}
              <PlayerCard
                name={partner.name}
                uri={partner.avatarUrl}
                tone={tones.partner}
                align="right"
                connection={partner.connection}
                badge={badges?.partner}
                score={hideScores ? undefined : session.scores[partner.id] ?? 0}
                isActive={partnerMove}
              />
            </View>
            {pause ? (
              <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.pause} accessibilityLiveRegion="polite">
                <Text style={styles.pauseText}>{pause}</Text>
              </Animated.View>
            ) : (
              <TurnIndicator label={prompt} mine={myTurn} />
            )}
            <View style={styles.stage}>{children}</View>
          </>
        ) : (
          <GameLobby game={game} info={info} onLeave={navigation.goBack} />
        )}
      </Screen>

      <GameResultModal game={game} summary={summary} onLeave={navigation.goBack} />
      <GameExitModal
        visible={Boolean(leaving) && !released}
        partnerName={partner.name}
        onStay={() => setLeaving(null)}
        onLeave={() => setReleased(true)}
        onEnd={async () => {
          await game.end();
          setReleased(true);
        }}
      />
      <Sheet visible={help} title={info.title} onClose={() => setHelp(false)}>
        <Text style={styles.help}>{info.howTo}</Text>
      </Sheet>
    </View>
  );
};

const useStyles = createStyles((theme) => ({
  fill: { ...StyleSheet.absoluteFillObject },
  players: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  gap: { width: 8 },
  stage: { flex: 1, justifyContent: 'center' },
  pause: { borderRadius: Radii.md, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: theme.colors.creamTint },
  pauseText: { ...Typography.label, textAlign: 'center', color: theme.colors.text },
  help: { ...Typography.body, color: theme.colors.textSecondary },
}));
