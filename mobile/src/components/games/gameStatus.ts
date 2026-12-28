import { useCouple } from '../../hooks/useCouple';
import { GameSummary, GameType } from '../../types/realtime';

export interface GameCardStatus {
  label: string;
  action: string;
  /** Something is waiting for this player. */
  urgent: boolean;
}

/** What is really going on in a game right now, or null when nothing is. */
export function describeGame(game: GameSummary | undefined, myId: string, partnerName: string): GameCardStatus | null {
  if (!game) return null;
  if (game.status === 'pending') {
    return game.invitedBy === myId
      ? { label: `${partnerName} is invited`, action: 'Open', urgent: false }
      : { label: `${partnerName} invited you`, action: 'Join now', urgent: true };
  }
  if (game.status !== 'active') return null;
  const mine = game.waitingOn.includes(myId);
  const both = mine && game.waitingOn.length > 1;
  return {
    label: both ? 'Waiting for you both' : mine ? 'Your turn' : `${partnerName}'s turn`,
    action: 'Continue',
    urgent: mine,
  };
}

/** Status for every game that is open, straight from the live state. */
export function useGameStatuses(): (type: GameType) => GameCardStatus | null {
  const { me, partner, live } = useCouple();
  return (type) => describeGame(live?.games.find((game) => game.gameType === type), me.id, partner.name);
}
