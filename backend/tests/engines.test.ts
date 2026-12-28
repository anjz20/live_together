import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ENGINES, GAME_TYPES, GameAction, GameContext, GameRuleError, Players } from '../src/modules/games/engines';
import { ludoEngine, LudoState, absoluteCell } from '../src/modules/games/engines/ludo.engine';

const A = 'aaa';
const B = 'bbb';
const players: Players = [A, B];

/** Feeds a fixed list of random numbers, then falls back to zero. */
const context = (rolls: number[] = [], extra: Partial<GameContext> = {}): GameContext => ({
  players,
  firstPlayer: 0,
  randomInt: (max) => (rolls.shift() ?? 0) % max,
  ...extra,
});

const play = (type: keyof typeof ENGINES, state: any, moves: Array<[string, GameAction]>, ctx = context()) =>
  moves.reduce((current, [player, action]) => ENGINES[type].apply(current, player, action, ctx), state);

const rejects = (fn: () => unknown, code: string) =>
  assert.throws(fn, (error) => error instanceof GameRuleError && error.code === code);

test('tic tac toe: wins, draws, and refuses illegal moves', () => {
  const engine = ENGINES.tic_tac_toe;
  const start = engine.create(context());
  const place = (index: number): GameAction => ({ type: 'place', index });

  rejects(() => engine.apply(start, B, place(0), context()), 'NOT_YOUR_TURN');
  rejects(() => engine.apply(start, A, place(9), context()), 'INVALID_INPUT');
  rejects(() => play('tic_tac_toe', start, [[A, place(4)], [B, place(4)]]), 'ILLEGAL_MOVE');

  const won = play('tic_tac_toe', start, [[A, place(0)], [B, place(3)], [A, place(1)], [B, place(4)], [A, place(2)]]);
  assert.deepEqual(engine.outcome(won, players), { winnerUserId: A, isDraw: false });
  assert.deepEqual(won.winningLine, [0, 1, 2]);

  const order = [0, 1, 2, 4, 3, 5, 7, 6, 8];
  const drawn = play('tic_tac_toe', start, order.map((index, i) => [i % 2 ? B : A, place(index)]));
  assert.deepEqual(engine.outcome(drawn, players), { winnerUserId: null, isDraw: true });
});

test('connect four: finds vertical, horizontal and both diagonal lines, and full columns', () => {
  const engine = ENGINES.connect_four;
  const drop = (columns: number[]) =>
    play('connect_four', engine.create(context()), columns.map((column, i) => [i % 2 ? B : A, { type: 'drop', column }]));

  assert.equal(drop([0, 1, 0, 1, 0, 1, 0]).winner, A);
  assert.equal(drop([0, 0, 1, 1, 2, 2, 3]).winner, A);
  assert.equal(drop([0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3]).winner, A);
  assert.equal(drop([6, 5, 5, 4, 4, 3, 4, 3, 3, 0, 3]).winner, A);
  rejects(() => drop([0, 0, 0, 0, 0, 0, 0]), 'ILLEGAL_MOVE');
});

test('ludo: needs a six to leave the yard, captures, and grants extra turns', () => {
  const roll: GameAction = { type: 'roll' };
  const start = ludoEngine.create(context());

  const noMove = ludoEngine.apply(start, A, roll, context([2]));
  assert.equal(noMove.turnUserId, B, 'turn passes when nothing can move');
  assert.equal(noMove.lastRoll?.value, 3, 'the wasted roll is still shown');

  const six = ludoEngine.apply(start, A, roll, context([5]));
  assert.deepEqual(six.movable, [0, 1, 2, 3]);
  rejects(() => ludoEngine.apply(six, A, roll, context()), 'ILLEGAL_MOVE');
  const out = ludoEngine.apply(six, A, { type: 'move', token: 0 }, context());
  assert.equal(out.tokens[A][0], 1);
  assert.equal(out.turnUserId, A, 'a six plays again');

  // A stands three cells behind B on the shared track, off any safe square.
  const chase: LudoState = { ...start, tokens: { [A]: [28, 0, 0, 0], [B]: [5, 0, 0, 0] } };
  assert.equal(absoluteCell('violet', 5), absoluteCell('rose', 31));
  const hit = ludoEngine.apply(ludoEngine.apply(chase, A, roll, context([2])), A, { type: 'move', token: 0 }, context());
  assert.equal(hit.lastEvent?.kind, 'capture');
  assert.equal(hit.tokens[B][0], 0);
  assert.equal(hit.turnUserId, A, 'a capture plays again');

  const nearHome: LudoState = { ...start, tokens: { [A]: [57, 57, 57, 55], [B]: [0, 0, 0, 0] } };
  assert.equal(ludoEngine.apply(nearHome, A, roll, context([2])).turnUserId, B, 'home needs an exact roll');
  const won = ludoEngine.apply(ludoEngine.apply(nearHome, A, roll, context([1])), A, { type: 'move', token: 3 }, context());
  assert.deepEqual(ludoEngine.outcome(won, players), { winnerUserId: A, isDraw: false });

  let streak = ludoEngine.apply(start, A, roll, context([5]));
  streak = ludoEngine.apply(streak, A, { type: 'move', token: 0 }, context());
  streak = ludoEngine.apply(streak, A, roll, context([5]));
  streak = ludoEngine.apply(streak, A, { type: 'move', token: 0 }, context());
  streak = ludoEngine.apply(streak, A, roll, context([5]));
  assert.equal(streak.turnUserId, B, 'a third six in a row ends the turn');
});

test('memory match: hides cards, keeps the turn on a match, passes it on a miss', () => {
  const engine = ENGINES.memory_match;
  const state = engine.create(context());
  const pairOf = (index: number) => state.cards.findIndex((card: string, i: number) => i !== index && card === state.cards[index]);
  const flip = (card: number): GameAction => ({ type: 'flip', card });

  assert.ok((engine.view(state, A, players).cards as unknown[]).every((card) => card === null));

  const matched = play('memory_match', state, [[A, flip(0)], [A, flip(pairOf(0))]]);
  assert.equal(matched.turnUserId, A);
  assert.equal(matched.scores[A], 1);

  const wrong = [1, 2, 3].find((i) => i !== pairOf(0))!;
  const missed = play('memory_match', state, [[A, flip(0)], [A, flip(wrong)]]);
  assert.equal(missed.turnUserId, B);
  assert.equal((engine.view(missed, B, players).cards as unknown[]).filter(Boolean).length, 2, 'both phones see the missed pair');
  const next = engine.apply(missed, B, flip(5), context());
  assert.equal((engine.view(next, A, players).cards as unknown[]).filter(Boolean).length, 1);
});

test('rock paper scissors: never leaks a pick, and settles a timeout fairly', () => {
  const engine = ENGINES.rock_paper_scissors;
  const start = engine.create(context());
  const pick = (hand: string, round = 1): GameAction => ({ type: 'pick', hand, round });

  const half = engine.apply(start, A, pick('rock'), context());
  assert.ok(!JSON.stringify(engine.view(half, B, players)).includes('rock'));
  assert.equal(engine.view(half, B, players).partnerPicked, true);
  rejects(() => engine.apply(half, A, pick('paper'), context()), 'ILLEGAL_MOVE');

  const settled = engine.apply(half, B, pick('scissors'), context());
  assert.equal(settled.scores[A], 1);
  assert.equal(settled.round, 2);
  rejects(() => engine.apply(settled, B, pick('paper', 1), context()), 'ROUND_OVER');
  assert.equal(engine.onTimeout!(half, context()).scores[A], 1);
  assert.deepEqual(engine.onTimeout!(start, context()).scores, { [A]: 0, [B]: 0 });
});

test('quizzes: keep answers secret until both are in, and score each mode by its own rule', () => {
  for (const type of ['would_you_rather', 'couple_quiz', 'who_knows_whom'] as const) {
    const engine = ENGINES[type];
    let state = engine.create(context());
    const half = engine.apply(state, A, { type: 'answer', round: 0, option: 1 }, context());
    const seen = engine.view(half, B, players);
    assert.equal(seen.partnerAnswered, true);
    assert.equal(seen.partnerAnswer, null);
    rejects(() => engine.apply(half, B, { type: 'next', round: 0 }, context()), 'ILLEGAL_MOVE');

    const total = (seen.totalRounds as number);
    for (let round = 0; round < total; round += 1) {
      state = play(type, state, [
        [A, { type: 'answer', round, option: 1 }],
        [B, { type: 'answer', round, option: 1 }],
        [B, { type: 'next', round }],
      ]);
      if (round + 1 < total) rejects(() => engine.apply(state, A, { type: 'next', round }, context()), 'ROUND_OVER');
    }
    const outcome = engine.outcome(state, players)!;
    if (type === 'who_knows_whom') {
      assert.deepEqual(state.scores, { [A]: total / 2, [B]: total / 2 }, 'each partner guesses half the time');
      assert.equal(outcome.isDraw, true);
    } else {
      assert.equal(outcome.cooperative, true);
      assert.equal(state.scores[A], total);
    }
  }
});

test('truth or dare: the partner decides when a turn is done, and skips run out', () => {
  const engine = ENGINES.truth_or_dare;
  const choose: GameAction = { type: 'choose', category: 'funny', kind: 'dare' };
  let state = play('truth_or_dare', engine.create(context()), [[A, choose], [A, { type: 'skip' }], [A, { type: 'skip' }]]);
  rejects(() => engine.apply(state, A, { type: 'skip' }, context()), 'ILLEGAL_MOVE');
  state = engine.apply(state, A, { type: 'answer' }, context());
  rejects(() => engine.apply(state, A, { type: 'react', reaction: 'love' }, context()), 'ILLEGAL_MOVE');
  assert.equal(engine.apply(state, B, { type: 'react', reaction: 'again' }, context()).phase, 'answer');
  state = engine.apply(state, B, { type: 'react', reaction: 'love' }, context());
  assert.equal(state.turnUserId, B);
  assert.equal(state.scores[A], 1);

  const truth = engine.apply(state, B, { type: 'choose', category: 'romantic', kind: 'truth' }, context());
  rejects(() => engine.apply(truth, B, { type: 'answer', text: '  ' }, context()), 'INVALID_INPUT');
});

test('draw and guess: the word stays with the artist, near misses are flagged, speed is rewarded', () => {
  const engine = ENGINES.draw_guess;
  let state = engine.create(context());
  assert.deepEqual(engine.view(state, B, players).choices, []);
  state = engine.apply(state, A, { type: 'choose', index: 0 }, context());
  const word: string = state.word;
  const seen = JSON.stringify(engine.view(state, B, players));
  assert.ok(!seen.includes(`"${word}"`), 'the guesser never receives the word');
  rejects(() => engine.apply(state, A, { type: 'guess', text: word }, context()), 'ILLEGAL_MOVE');

  const near = engine.apply(state, B, { type: 'guess', text: `${word}x` }, context());
  assert.equal(near.guesses[0].close, word.length > 3);
  const solved = engine.apply(near, B, { type: 'guess', text: ` ${word.toUpperCase()}! ` }, context([], { remainingMs: 45_000 }));
  assert.equal(solved.phase, 'reveal');
  assert.equal(solved.scores[B], 75);
  assert.equal(solved.scores[A], 50);
  assert.equal(engine.onTimeout!(state, context()).result.guessed, false);
  assert.equal(engine.apply(solved, A, { type: 'next', round: 1 }, context()).drawerId, B);
});

test('every engine survives storage, refuses unknown moves, and names who it waits for', () => {
  for (const type of GAME_TYPES) {
    const engine = ENGINES[type];
    const state = engine.create(context());
    assert.deepEqual(JSON.parse(JSON.stringify(state)), state, `${type} state is plain JSON`);
    assert.throws(() => engine.apply(state, A, { type: 'hack', round: 0 }, context()), GameRuleError);
    assert.ok(engine.waitingOn(state, players).length > 0);
    assert.equal(engine.outcome(state, players), null);
  }
});
