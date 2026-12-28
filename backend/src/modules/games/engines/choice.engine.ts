import { ChoiceQuestion, COUPLE_QUIZ, WHO_KNOWS_WHOM, WOULD_YOU_RATHER } from '../content/questions';
import {
  GameEngine, GameRuleError, GameType, otherPlayer, Players, requireInt, shuffle, winnerByScore, zeroScores,
} from './types';

export interface ChoiceRound {
  round: number;
  text: string;
  options: string[];
  answers: Record<string, number | null>;
  matched: boolean;
  subjectUserId: string | null;
}

export interface ChoiceState {
  questions: ChoiceQuestion[];
  round: number;
  phase: 'answering' | 'revealed';
  answers: Record<string, number | null>;
  /** Who the question is about. Only used by "Who Knows Whom Better". */
  firstSubject: string | null;
  scores: Record<string, number>;
  history: ChoiceRound[];
  finished: boolean;
}

interface ChoiceConfig {
  type: GameType;
  bank: ChoiceQuestion[];
  rounds: number;
  timerMs: number | null;
  /** 'match': the team scores when answers agree. 'predict': the guesser scores for reading their partner. */
  scoring: 'match' | 'predict';
}

function subjectOf(state: ChoiceState, players: Players, round = state.round): string | null {
  if (!state.firstSubject) return null;
  return round % 2 === 0 ? state.firstSubject : otherPlayer(players, state.firstSubject);
}

function createChoiceEngine(config: ChoiceConfig): GameEngine<ChoiceState> {
  const reveal = (state: ChoiceState, players: Players): ChoiceState => {
    const [a, b] = players;
    const matched = state.answers[a] !== null && state.answers[a] === state.answers[b];
    const subjectUserId = subjectOf(state, players);
    const scores = { ...state.scores };
    if (matched) {
      if (config.scoring === 'match') {
        scores[a] += 1;
        scores[b] += 1;
      } else {
        scores[otherPlayer(players, subjectUserId!)] += 1;
      }
    }
    const { text, options } = state.questions[state.round];
    return {
      ...state,
      phase: 'revealed',
      scores,
      history: [
        ...state.history,
        { round: state.round, text, options, answers: { ...state.answers }, matched, subjectUserId },
      ],
    };
  };

  return {
    type: config.type,
    strictVersion: false,

    create({ players, firstPlayer, randomInt }) {
      return {
        questions: shuffle(config.bank, randomInt).slice(0, config.rounds),
        round: 0,
        phase: 'answering',
        answers: { [players[0]]: null, [players[1]]: null },
        firstSubject: config.scoring === 'predict' ? players[firstPlayer] : null,
        scores: zeroScores(players),
        history: [],
        finished: false,
      };
    },

    apply(state, userId, action, { players }) {
      const round = requireInt(action.round, 0, state.questions.length - 1, 'round');
      if (round !== state.round) throw new GameRuleError('That question is over', 'ROUND_OVER');

      if (action.type === 'answer') {
        if (state.phase !== 'answering') throw new GameRuleError('Answers are already revealed', 'ROUND_OVER');
        if (state.answers[userId] !== null) throw new GameRuleError('You already answered');
        const option = requireInt(action.option, 0, state.questions[round].options.length - 1, 'answer');
        const next = { ...state, answers: { ...state.answers, [userId]: option } };
        return next.answers[otherPlayer(players, userId)] !== null ? reveal(next, players) : next;
      }

      if (action.type === 'next') {
        if (state.phase !== 'revealed') throw new GameRuleError('Your partner is still choosing');
        if (state.round + 1 >= state.questions.length) return { ...state, finished: true };
        return {
          ...state,
          round: state.round + 1,
          phase: 'answering',
          answers: { [players[0]]: null, [players[1]]: null },
        };
      }

      throw new GameRuleError('Unknown move', 'INVALID_INPUT');
    },

    waitingOn: (state, players) =>
      state.finished || state.phase === 'revealed' ? [] : players.filter((id) => state.answers[id] === null),

    outcome(state, players) {
      if (!state.finished) return null;
      if (config.scoring === 'predict') return winnerByScore(state.scores, players);
      return { winnerUserId: null, isDraw: false, cooperative: true };
    },

    scores: (state) => ({ ...state.scores }),

    view(state, userId, players) {
      const partner = otherPlayer(players, userId);
      const revealed = state.phase === 'revealed';
      return {
        round: state.round,
        totalRounds: state.questions.length,
        question: state.questions[state.round],
        phase: state.phase,
        subjectUserId: subjectOf(state, players),
        myAnswer: state.answers[userId],
        partnerAnswered: state.answers[partner] !== null,
        partnerAnswer: revealed ? state.answers[partner] : null,
        matched: revealed ? state.history[state.history.length - 1].matched : null,
        scores: state.scores,
        history: state.history,
        finished: state.finished,
      };
    },

    timerMs: (state) => (state.phase === 'answering' && !state.finished ? config.timerMs : null),
    timerKey: (state) => `${state.phase}-${state.round}`,
    onTimeout: (state, { players }) => (state.phase === 'answering' ? reveal(state, players) : state),
  };
}

export const wouldYouRatherEngine = createChoiceEngine({
  type: 'would_you_rather', bank: WOULD_YOU_RATHER, rounds: 8, timerMs: null, scoring: 'match',
});
export const coupleQuizEngine = createChoiceEngine({
  type: 'couple_quiz', bank: COUPLE_QUIZ, rounds: 8, timerMs: 30_000, scoring: 'match',
});
export const whoKnowsWhomEngine = createChoiceEngine({
  type: 'who_knows_whom', bank: WHO_KNOWS_WHOM, rounds: 10, timerMs: 30_000, scoring: 'predict',
});
