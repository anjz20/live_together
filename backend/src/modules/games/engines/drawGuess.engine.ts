import { DRAW_WORDS } from '../content/drawWords';
import {
  GameContext, GameEngine, GameRuleError, otherPlayer, Players, requireInt, shuffle, winnerByScore, zeroScores,
} from './types';

export const DRAW_ROUNDS = 6;
const DRAW_MS = 90_000;
const CHOOSE_MS = 20_000;

export interface DrawGuessState {
  round: number;
  drawerId: string;
  phase: 'choosing' | 'drawing' | 'reveal';
  deck: string[];
  choices: string[];
  word: string | null;
  clears: number;
  guesses: { id: number; text: string; close: boolean; correct: boolean }[];
  scores: Record<string, number>;
  result: { guessed: boolean; word: string; guesserPoints: number; drawerPoints: number } | null;
  finished: boolean;
}

const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, '');

function withinOneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  return (
    a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)
  );
}

function startRound(state: DrawGuessState, round: number, drawerId: string): DrawGuessState {
  return {
    ...state,
    round,
    drawerId,
    phase: 'choosing',
    choices: state.deck.slice(0, 3),
    deck: state.deck.slice(3),
    word: null,
    clears: 0,
    guesses: [],
    result: null,
  };
}

/** Identifies one drawing surface. Strokes tagged with an older id are ignored everywhere. */
export function canvasId(state: Pick<DrawGuessState, 'round' | 'clears'>): string {
  return `${state.round}-${state.clears}`;
}

export const drawGuessEngine: GameEngine<DrawGuessState> = {
  type: 'draw_guess',
  strictVersion: false,

  create({ players, firstPlayer, randomInt }) {
    const base: DrawGuessState = {
      round: 1,
      drawerId: players[firstPlayer],
      phase: 'choosing',
      deck: shuffle(DRAW_WORDS, randomInt).slice(0, DRAW_ROUNDS * 3),
      choices: [],
      word: null,
      clears: 0,
      guesses: [],
      scores: zeroScores(players),
      result: null,
      finished: false,
    };
    return startRound(base, 1, players[firstPlayer]);
  },

  apply(state, userId, action, ctx) {
    const { players } = ctx;
    const isDrawer = state.drawerId === userId;

    if (action.type === 'choose') {
      if (!isDrawer) throw new GameRuleError('Your partner is picking a word', 'NOT_YOUR_TURN');
      if (state.phase !== 'choosing') throw new GameRuleError('You already picked a word');
      const index = requireInt(action.index, 0, state.choices.length - 1, 'word');
      return { ...state, phase: 'drawing', word: state.choices[index], choices: [] };
    }

    if (action.type === 'clear') {
      if (!isDrawer || state.phase !== 'drawing') throw new GameRuleError('Only the artist can clear the canvas');
      return { ...state, clears: state.clears + 1 };
    }

    if (action.type === 'guess') {
      if (isDrawer) throw new GameRuleError('You are the artist this round');
      if (state.phase !== 'drawing') throw new GameRuleError('This round is over', 'ROUND_OVER');
      const text = typeof action.text === 'string' ? action.text.trim().slice(0, 40) : '';
      const guess = normalise(text);
      if (!guess) throw new GameRuleError('Type a guess first', 'INVALID_INPUT');
      const target = normalise(state.word!);
      const correct = guess === target;
      const guesses = [
        ...state.guesses,
        { id: state.guesses.length + 1, text, correct, close: !correct && target.length > 3 && withinOneEdit(guess, target) },
      ].slice(-30);
      if (!correct) return { ...state, guesses };

      const guesserPoints = 50 + Math.round(50 * remainingRatio(ctx));
      const drawerPoints = 50;
      return {
        ...state,
        guesses,
        phase: 'reveal',
        scores: {
          [userId]: state.scores[userId] + guesserPoints,
          [state.drawerId]: state.scores[state.drawerId] + drawerPoints,
        },
        result: { guessed: true, word: state.word!, guesserPoints, drawerPoints },
      };
    }

    if (action.type === 'next') {
      const round = requireInt(action.round, 1, DRAW_ROUNDS, 'round');
      if (round !== state.round) throw new GameRuleError('That round is over', 'ROUND_OVER');
      if (state.phase !== 'reveal') throw new GameRuleError('This round is still going');
      if (state.round >= DRAW_ROUNDS) return { ...state, finished: true };
      return startRound(state, state.round + 1, otherPlayer(players, state.drawerId));
    }

    throw new GameRuleError('Unknown move', 'INVALID_INPUT');
  },

  waitingOn(state, players: Players) {
    if (state.finished || state.phase === 'reveal') return [];
    return [state.phase === 'choosing' ? state.drawerId : otherPlayer(players, state.drawerId)];
  },
  outcome: (state, players) => (state.finished ? winnerByScore(state.scores, players) : null),
  scores: (state) => ({ ...state.scores }),

  view(state, userId) {
    const isDrawer = state.drawerId === userId;
    const showWord = isDrawer || state.phase === 'reveal';
    return {
      round: state.round,
      totalRounds: DRAW_ROUNDS,
      drawerId: state.drawerId,
      phase: state.phase,
      choices: isDrawer ? state.choices : [],
      word: showWord ? state.word : null,
      wordHint: state.word ? state.word.replace(/[^ ]/g, '_') : null,
      canvasId: canvasId(state),
      guesses: state.guesses,
      scores: state.scores,
      result: state.result,
      finished: state.finished,
    };
  },

  timerMs: (state) => (state.phase === 'drawing' ? DRAW_MS : state.phase === 'choosing' ? CHOOSE_MS : null),
  timerKey: (state) => `${state.phase}-${state.round}`,
  onTimeout(state, { randomInt }) {
    if (state.phase === 'choosing') {
      return { ...state, phase: 'drawing', word: state.choices[randomInt(state.choices.length)], choices: [] };
    }
    if (state.phase === 'drawing') {
      return {
        ...state,
        phase: 'reveal',
        result: { guessed: false, word: state.word!, guesserPoints: 0, drawerPoints: 0 },
      };
    }
    return state;
  },
};

function remainingRatio(ctx: GameContext): number {
  return Math.max(0, Math.min(1, (ctx.remainingMs ?? 0) / DRAW_MS));
}
