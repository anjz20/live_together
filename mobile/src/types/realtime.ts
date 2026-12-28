export type GameType =
  | 'tic_tac_toe'
  | 'ludo'
  | 'truth_or_dare'
  | 'would_you_rather'
  | 'couple_quiz'
  | 'who_knows_whom'
  | 'memory_match'
  | 'connect_four'
  | 'rock_paper_scissors'
  | 'draw_guess';

export type GameStatus = 'pending' | 'active' | 'completed' | 'abandoned' | 'declined' | 'expired';
export type PartnerConnection = 'online' | 'reconnecting' | 'offline';

export type Activity =
  | { kind: 'playing'; gameType: GameType; sessionId: string }
  | { kind: 'listening' }
  | { kind: 'watching' };

export interface LiveMember {
  userId: string;
  displayName: string;
  avatarUrl: string;
  connection: PartnerConnection;
  lastSeen: string | null;
  isTyping: boolean;
  activity: Activity | null;
}

export interface GameSummary {
  sessionId: string;
  gameType: GameType;
  status: GameStatus;
  invitedBy: string | null;
  inviteExpiresAt: string | null;
  waitingOn: string[];
  scores: Record<string, number>;
  version: number;
  updatedAt: string;
}

export interface LiveState {
  coupleId: string;
  serverNow: number;
  members: LiveMember[];
  together: Activity | null;
  games: GameSummary[];
  media: {
    music: { isPlaying: boolean; track: string; uri: string | null; artworkUrl: string | null; since: string; positionSec: number } | null;
    video: { isPlaying: boolean; url: string; title: string; since: string; positionSec: number } | null;
  };
}

export interface GameTimer {
  key: string;
  durationMs: number;
  endsAt: string | null;
  remainingMs: number;
}

export interface Stroke {
  id: string;
  canvasId: string;
  color: string;
  width: number;
  points: number[];
}

export interface GameSession<S = any> extends GameSummary {
  _id: string;
  players: [string, string];
  state: S | null;
  series: Record<string, number>;
  matchNumber: number;
  currentTurnUserId: string | null;
  winnerUserId: string | null;
  isDraw: boolean;
  cooperative: boolean;
  timer: GameTimer | null;
  rematchVotes: string[];
  endedBy: string | null;
  canvas?: Stroke[];
  serverNow: number;
}
