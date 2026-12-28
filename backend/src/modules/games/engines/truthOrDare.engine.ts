import { TOD_CATEGORIES, TodCategory, TodKind, TRUTH_OR_DARE } from '../content/truthOrDare';
import { GameContext, GameEngine, GameRuleError, otherPlayer, zeroScores } from './types';

export const TOD_ROUNDS = 10;
const REACTIONS = ['love', 'laugh', 'wow'] as const;

export interface TruthOrDareState {
  round: number;
  turnUserId: string;
  phase: 'choose' | 'answer' | 'react';
  category: TodCategory | null;
  kind: TodKind | null;
  prompt: string | null;
  response: string | null;
  used: string[];
  skipsLeft: Record<string, number>;
  scores: Record<string, number>;
  lastTurn: { userId: string; kind: TodKind; prompt: string; response: string | null; reaction: string } | null;
  finished: boolean;
}

function drawPrompt(state: TruthOrDareState, category: TodCategory, kind: TodKind, randomInt: GameContext['randomInt']) {
  const bank = TRUTH_OR_DARE[category][kind];
  const fresh = bank.filter((prompt) => !state.used.includes(prompt));
  const pool = fresh.length > 0 ? fresh : bank.filter((prompt) => prompt !== state.prompt);
  return pool[randomInt(pool.length)];
}

export const truthOrDareEngine: GameEngine<TruthOrDareState> = {
  type: 'truth_or_dare',
  strictVersion: false,

  create({ players, firstPlayer }) {
    return {
      round: 1,
      turnUserId: players[firstPlayer],
      phase: 'choose',
      category: null,
      kind: null,
      prompt: null,
      response: null,
      used: [],
      skipsLeft: { [players[0]]: 2, [players[1]]: 2 },
      scores: zeroScores(players),
      lastTurn: null,
      finished: false,
    };
  },

  apply(state, userId, action, { players, randomInt }) {
    const isActive = state.turnUserId === userId;

    if (action.type === 'choose') {
      if (!isActive) throw new GameRuleError("It's your partner's turn", 'NOT_YOUR_TURN');
      if (state.phase !== 'choose') throw new GameRuleError('Finish this card first');
      const category = action.category as TodCategory;
      const kind = action.kind as TodKind;
      if (!TOD_CATEGORIES.includes(category) || (kind !== 'truth' && kind !== 'dare')) {
        throw new GameRuleError('Pick a category, then truth or dare', 'INVALID_INPUT');
      }
      const prompt = drawPrompt(state, category, kind, randomInt);
      return { ...state, phase: 'answer', category, kind, prompt, response: null, used: [...state.used, prompt] };
    }

    if (action.type === 'skip') {
      if (!isActive || state.phase !== 'answer') throw new GameRuleError('Nothing to skip right now');
      if (state.skipsLeft[userId] <= 0) throw new GameRuleError('No skips left, you have to do this one');
      const prompt = drawPrompt(state, state.category!, state.kind!, randomInt);
      return {
        ...state,
        prompt,
        used: [...state.used, prompt],
        skipsLeft: { ...state.skipsLeft, [userId]: state.skipsLeft[userId] - 1 },
      };
    }

    if (action.type === 'answer') {
      if (!isActive || state.phase !== 'answer') throw new GameRuleError("It's your partner's turn", 'NOT_YOUR_TURN');
      const text = typeof action.text === 'string' ? action.text.trim().slice(0, 500) : '';
      if (state.kind === 'truth' && !text) throw new GameRuleError('Write your truth first', 'INVALID_INPUT');
      return { ...state, phase: 'react', response: text || null };
    }

    if (action.type === 'react') {
      if (isActive || state.phase !== 'react') throw new GameRuleError('Wait for your partner to react');
      if (action.reaction === 'again') {
        if (state.kind !== 'dare') throw new GameRuleError('Only a dare can be asked again');
        return { ...state, phase: 'answer', response: null };
      }
      const reaction = String(action.reaction);
      if (!(REACTIONS as readonly string[]).includes(reaction)) {
        throw new GameRuleError('Pick a reaction', 'INVALID_INPUT');
      }
      const finished = state.round >= TOD_ROUNDS;
      return {
        ...state,
        scores: { ...state.scores, [state.turnUserId]: state.scores[state.turnUserId] + 1 },
        lastTurn: {
          userId: state.turnUserId, kind: state.kind!, prompt: state.prompt!, response: state.response, reaction,
        },
        turnUserId: otherPlayer(players, state.turnUserId),
        round: finished ? state.round : state.round + 1,
        phase: 'choose',
        category: null,
        kind: null,
        prompt: null,
        response: null,
        finished,
      };
    }

    throw new GameRuleError('Unknown move', 'INVALID_INPUT');
  },

  waitingOn(state, players) {
    if (state.finished) return [];
    return [state.phase === 'react' ? otherPlayer(players, state.turnUserId) : state.turnUserId];
  },
  outcome: (state) => (state.finished ? { winnerUserId: null, isDraw: false, cooperative: true } : null),
  scores: (state) => ({ ...state.scores }),
  view: ({ used: _used, ...state }) => ({ ...state, totalRounds: TOD_ROUNDS }),
};
