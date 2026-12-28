import { GameEngine, GameRuleError, otherPlayer, Players, requireInt, winnerByScore, zeroScores } from './types';

export type Hand = 'rock' | 'paper' | 'scissors';
const BEATS: Record<Hand, Hand> = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
export const RPS_TARGET = 3;

export interface RpsRound {
  round: number;
  picks: Record<string, Hand | null>;
  winnerUserId: string | null;
}

export interface RpsState {
  round: number;
  picks: Record<string, Hand | null>;
  scores: Record<string, number>;
  history: RpsRound[];
}

function settle(state: RpsState, players: Players): RpsState {
  const [a, b] = players;
  const handA = state.picks[a];
  const handB = state.picks[b];
  // Nobody picked in time: deal the round again without recording it.
  if (!handA && !handB) return { ...state, round: state.round + 1 };

  let winner: string | null = null;
  if (handA && !handB) winner = a;
  else if (handB && !handA) winner = b;
  else if (handA && handB && handA !== handB) winner = BEATS[handA] === handB ? a : b;

  return {
    round: state.round + 1,
    picks: { [a]: null, [b]: null },
    scores: winner ? { ...state.scores, [winner]: state.scores[winner] + 1 } : state.scores,
    history: [...state.history, { round: state.round, picks: { ...state.picks }, winnerUserId: winner }].slice(-12),
  };
}

const isOver = (state: RpsState) => Object.values(state.scores).some((score) => score >= RPS_TARGET);

export const rockPaperScissorsEngine: GameEngine<RpsState> = {
  type: 'rock_paper_scissors',
  strictVersion: false,

  create({ players }) {
    return {
      round: 1,
      picks: { [players[0]]: null, [players[1]]: null },
      scores: zeroScores(players),
      history: [],
    };
  },

  apply(state, userId, action, { players }) {
    if (action.type !== 'pick') throw new GameRuleError('Unknown move', 'INVALID_INPUT');
    const round = requireInt(action.round, 1, 10_000, 'round');
    if (round !== state.round) throw new GameRuleError('That round is over', 'ROUND_OVER');
    if (typeof action.hand !== 'string' || !(action.hand in BEATS)) {
      throw new GameRuleError('Pick rock, paper or scissors', 'INVALID_INPUT');
    }
    if (state.picks[userId]) throw new GameRuleError('You already picked');

    const next = { ...state, picks: { ...state.picks, [userId]: action.hand as Hand } };
    return next.picks[otherPlayer(players, userId)] ? settle(next, players) : next;
  },

  waitingOn: (state, players) => (isOver(state) ? [] : players.filter((id) => !state.picks[id])),
  outcome: (state, players) => (isOver(state) ? winnerByScore(state.scores, players) : null),
  scores: (state) => ({ ...state.scores }),
  view(state, userId, players) {
    const partner = otherPlayer(players, userId);
    return {
      round: state.round,
      target: RPS_TARGET,
      scores: state.scores,
      history: state.history,
      myPick: state.picks[userId],
      partnerPicked: Boolean(state.picks[partner]),
    };
  },
  // The reveal animation of the previous round runs inside this window, hence the extra seconds.
  timerMs: () => 25_000,
  timerKey: (state) => `round-${state.round}`,
  onTimeout: (state, { players }) => settle(state, players),
};
