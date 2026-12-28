import { coupleQuizEngine, whoKnowsWhomEngine, wouldYouRatherEngine } from './choice.engine';
import { connectFourEngine } from './connectFour.engine';
import { drawGuessEngine } from './drawGuess.engine';
import { ludoEngine } from './ludo.engine';
import { memoryMatchEngine } from './memoryMatch.engine';
import { rockPaperScissorsEngine } from './rockPaperScissors.engine';
import { ticTacToeEngine } from './ticTacToe.engine';
import { truthOrDareEngine } from './truthOrDare.engine';
import { GameEngine, GameType } from './types';

export const ENGINES: Record<GameType, GameEngine> = {
  tic_tac_toe: ticTacToeEngine,
  ludo: ludoEngine,
  truth_or_dare: truthOrDareEngine,
  would_you_rather: wouldYouRatherEngine,
  couple_quiz: coupleQuizEngine,
  who_knows_whom: whoKnowsWhomEngine,
  memory_match: memoryMatchEngine,
  connect_four: connectFourEngine,
  rock_paper_scissors: rockPaperScissorsEngine,
  draw_guess: drawGuessEngine,
};

export * from './types';
