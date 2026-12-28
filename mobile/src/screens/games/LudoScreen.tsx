import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Dice, LUDO_COLORS, LudoBoard, TUMBLE_MS } from '../../components/games/boards/LudoBoard';
import { LudoColor } from '../../components/games/boards/ludoPath';
import { GameShell } from '../../components/games/GameShell';
import { HeartShape } from '../../components/ui/Hearts';
import { useGameSession } from '../../hooks/useGameSession';
import { useLayout } from '../../hooks/useLayout';
import { haptic } from '../../services/haptics';
import { createStyles } from '../../theme/createStyles';
import { useTheme } from '../../theme/ThemeProvider';
import { Typography } from '../../theme/tokens';

interface State {
  colors: Record<string, LudoColor>;
  tokens: Record<string, number[]>;
  turnUserId: string;
  phase: 'roll' | 'move';
  dice: number | null;
  lastRoll: { userId: string; value: number; id: number } | null;
  movable: number[];
  lastEvent: { kind: 'move' | 'capture' | 'home' | 'no_move' | 'three_sixes' | 'timeout'; userId: string } | null;
  winner: string | null;
  turnCount: number;
}

const HomeCount: React.FC<{ color: LudoColor; count: number }> = ({ color, count }) => {
  const { theme } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.home} accessible accessibilityLabel={`${count} of 4 tokens home`}>
      <View style={styles.hearts}>
        {[0, 1, 2, 3].map((i) => (
          <HeartShape key={i} size={17} color={i < count ? LUDO_COLORS[color].main : theme.colors.border} />
        ))}
      </View>
      <Text style={styles.homeText}>{count} of 4 home</Text>
    </View>
  );
};

/** What just happened, for as long as it is still the latest news. */
function describe(state: State, myId: string, partner: string): string | null {
  const event = state.lastEvent;
  if (!event) return null;
  const mine = event.userId === myId;
  switch (event.kind) {
    case 'capture':
      return mine ? `You sent ${partner} back to the yard` : `${partner} sent you back to the yard`;
    case 'home':
      return mine ? 'One more safely home' : `${partner} brought one home`;
    case 'no_move':
      return mine ? `A ${state.lastRoll?.value}, and nothing could move` : `${partner} rolled ${state.lastRoll?.value} and could not move`;
    case 'three_sixes':
      return mine ? 'Three sixes in a row. Turn lost.' : `${partner} rolled three sixes and lost the turn`;
    case 'timeout':
      return mine ? 'You ran out of time' : `${partner} ran out of time`;
    default:
      return null;
  }
}

export const LudoScreen: React.FC = () => {
  const styles = useStyles();
  const { boardSize } = useLayout();
  const game = useGameSession<State>('ludo');
  const { state, me, partner, isMyMove, sending } = game;

  // Nobody should see which tokens can move before the dice has landed.
  const rollId = state?.lastRoll?.id ?? 0;
  const [settledRoll, setSettledRoll] = useState(rollId);
  useEffect(() => {
    if (rollId === settledRoll) return;
    const timer = setTimeout(() => setSettledRoll(rollId), TUMBLE_MS);
    return () => clearTimeout(timer);
  }, [rollId, settledRoll]);
  const tumbling = rollId !== settledRoll;

  useEffect(() => {
    if (state?.lastEvent?.kind === 'capture') haptic('heartbeat');
    if (state?.lastEvent?.kind === 'home') haptic('success');
  }, [state?.lastEvent?.kind, state?.turnCount]);

  const size = Math.min(boardSize(330), 560) - 12;
  const myColor = state?.colors[me.id] ?? 'violet';
  const partnerColor: LudoColor = myColor === 'rose' ? 'violet' : 'rose';
  const canRoll = isMyMove && !sending && !tumbling && state?.phase === 'roll';
  const news = state && !tumbling ? describe(state, me.id, partner.name) : null;
  const again = isMyMove && state?.phase === 'roll' && (state.lastEvent?.kind === 'capture' || state.lastEvent?.kind === 'home' || state.lastRoll?.userId === me.id);

  const prompt = !state
    ? ''
    : state.winner
      ? state.winner === me.id
        ? 'All four are home!'
        : `${partner.name} is home first`
      : tumbling
        ? 'Rolling…'
        : isMyMove
          ? state.phase === 'move'
            ? `You rolled ${state.dice}. Pick a token.`
            : again
              ? 'Roll again!'
              : 'Your turn. Roll the dice.'
          : state.phase === 'move'
            ? `${partner.name} rolled ${state.dice}`
            : `${partner.name} is about to roll`;

  return (
    <GameShell type="ludo" game={game} tones={{ me: myColor, partner: partnerColor }} hideScores prompt={prompt} mine={isMyMove && !tumbling}>
      {state && (
        <View style={styles.stage}>
          <LudoBoard
            size={size}
            tokens={state.tokens}
            colors={state.colors}
            myId={me.id}
            partnerName={partner.name}
            movable={isMyMove && !sending && !tumbling && state.phase === 'move' ? state.movable : []}
            onMove={(token) => game.play({ type: 'move', token })}
          />
          <View style={styles.tray}>
            <HomeCount color={myColor} count={state.tokens[me.id].filter((p) => p === 57).length} />
            <Dice
              value={state.lastRoll?.value ?? 1}
              rollId={rollId}
              color={state.colors[state.lastRoll && (tumbling || state.phase === 'move') ? state.lastRoll.userId : state.turnUserId]}
              size={62}
              canRoll={canRoll}
              onRoll={() => game.play({ type: 'roll' })}
            />
            <HomeCount color={partnerColor} count={state.tokens[partner.id].filter((p) => p === 57).length} />
          </View>
          <Text style={styles.news} numberOfLines={2} accessibilityLiveRegion="polite">
            {news ?? ' '}
          </Text>
        </View>
      )}
    </GameShell>
  );
};

const useStyles = createStyles((theme) => ({
  stage: { alignItems: 'center', gap: 14 },
  tray: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch', paddingHorizontal: 10 },
  home: { alignItems: 'center', gap: 4, minWidth: 96 },
  hearts: { flexDirection: 'row', gap: 3 },
  homeText: { ...Typography.caption, color: theme.colors.textSecondary },
  news: { ...Typography.label, textAlign: 'center', color: theme.colors.textSecondary },
}));
