import { GameType } from '../../types/realtime';

export type GameSection = 'board' | 'heart' | 'quick';

export interface GameInfo {
  type: GameType;
  route: string;
  title: string;
  tagline: string;
  duration: string;
  section: GameSection;
  /** Card surface in light and dark, and an ink that reads on both. */
  surface: [string, string];
  ink: [string, string];
  /** Shown while the partner is the one to act. */
  waitingText: string;
  howTo: string;
}

export const GAMES: Record<GameType, GameInfo> = {
  ludo: {
    type: 'ludo', route: 'Ludo', title: 'Ludo', section: 'board',
    tagline: 'Race all four hearts home', duration: '15 min',
    surface: ['#FFE9D6', '#4A3038'], ink: ['#A94A12', '#FFC59B'],
    waitingText: 'Your partner is rolling.',
    howTo: 'Roll a six to leave home. Land on your partner to send them back. First to bring all four hearts home wins.',
  },
  connect_four: {
    type: 'connect_four', route: 'ConnectFour', title: 'Connect Four', section: 'board',
    tagline: 'Drop four hearts in a row', duration: '5 min',
    surface: ['#E3E6FF', '#2F3158'], ink: ['#4148B8', '#BFC5FF'],
    waitingText: 'Your partner is choosing a column.',
    howTo: 'Tap a column to drop a heart. Four in a row wins: across, down or diagonal.',
  },
  tic_tac_toe: {
    type: 'tic_tac_toe', route: 'TicTacToe', title: 'Tic Tac Toe', section: 'board',
    tagline: 'A tiny duel of X and O', duration: '2 min',
    surface: ['#FFE1EC', '#4C2740'], ink: ['#B8316E', '#FF9CC6'],
    waitingText: 'Your partner is making a move.',
    howTo: 'Take turns. Three in a row wins the round.',
  },
  memory_match: {
    type: 'memory_match', route: 'MemoryMatch', title: 'Memory Match', section: 'board',
    tagline: 'Find the pairs before I do', duration: '4 min',
    surface: ['#E2F5EE', '#22443E'], ink: ['#1D7A5C', '#94E8CB'],
    waitingText: 'Your partner is turning cards.',
    howTo: 'Turn two cards. A pair scores a point and another go. Remember what your partner turns over.',
  },
  who_knows_whom: {
    type: 'who_knows_whom', route: 'WhoKnowsWhom', title: 'Who Knows Whom Better', section: 'heart',
    tagline: 'Guess what your love would pick', duration: '6 min',
    surface: ['#EDE3FF', '#3D2A5E'], ink: ['#6D35C4', '#D3B5FF'],
    waitingText: 'Your partner is choosing an answer.',
    howTo: 'One of you answers honestly, the other guesses. A right guess scores. Then you swap.',
  },
  truth_or_dare: {
    type: 'truth_or_dare', route: 'TruthOrDare', title: 'Truth or Dare', section: 'heart',
    tagline: 'Romantic, funny or deeply personal', duration: '10 min',
    surface: ['#FFE0E0', '#552A34'], ink: ['#B5323F', '#FFA9B0'],
    waitingText: 'Your partner is having their turn.',
    howTo: 'Choose a mood, then truth or dare. Answer in the app, and your partner reacts.',
  },
  would_you_rather: {
    type: 'would_you_rather', route: 'WouldYouRather', title: 'Would You Rather', section: 'heart',
    tagline: 'Choose together, see if you match', duration: '5 min',
    surface: ['#FFF0CF', '#4B3A26'], ink: ['#8F5E05', '#FFD98A'],
    waitingText: 'Your partner is choosing an answer.',
    howTo: 'You both choose in secret. Answers appear together once you have both decided.',
  },
  couple_quiz: {
    type: 'couple_quiz', route: 'CoupleQuiz', title: 'Couple Quiz', section: 'heart',
    tagline: 'How alike do you think?', duration: '5 min',
    surface: ['#DFF1FD', '#223F55'], ink: ['#1F6A97', '#A2DBFF'],
    waitingText: 'Your partner is choosing an answer.',
    howTo: 'Answer the same question about the two of you. Every match scores for both.',
  },
  rock_paper_scissors: {
    type: 'rock_paper_scissors', route: 'RockPaperScissors', title: 'Rock Paper Scissors', section: 'quick',
    tagline: 'First to three, loser owes a kiss', duration: '1 min',
    surface: ['#FBE3FA', '#48294F'], ink: ['#9A2F95', '#F5AEF1'],
    waitingText: 'Your partner is choosing a hand.',
    howTo: 'Choose in secret. Hands are shown together. First to three rounds wins.',
  },
  draw_guess: {
    type: 'draw_guess', route: 'DrawAndGuess', title: 'Draw and Guess', section: 'quick',
    tagline: 'Sketch it, let them guess it live', duration: '8 min',
    surface: ['#E4F3DA', '#304328'], ink: ['#447A22', '#BDE8A0'],
    waitingText: 'Your partner is drawing.',
    howTo: 'One of you draws a secret word while the other guesses. A quick guess is worth more. Then you swap.',
  },
};

export const GAME_SECTIONS: { id: GameSection; title: string; games: GameType[] }[] = [
  { id: 'board', title: 'Side by side', games: ['ludo', 'connect_four', 'tic_tac_toe', 'memory_match'] },
  { id: 'heart', title: 'Heart to heart', games: ['who_knows_whom', 'truth_or_dare', 'would_you_rather', 'couple_quiz'] },
  { id: 'quick', title: 'Quick and silly', games: ['rock_paper_scissors', 'draw_guess'] },
];
