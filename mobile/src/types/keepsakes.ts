export interface Memory {
  _id: string;
  authorId: string;
  title: string;
  caption?: string;
  imageUrl?: string;
  album: string;
  memoryDate: string;
}

export interface BucketItem {
  _id: string;
  title: string;
  notes?: string;
  completed: boolean;
  completedAt?: string;
  createdBy: string;
}

export type LetterMood = 'miss_me' | 'sad' | 'happy' | 'motivation' | 'anniversary' | 'custom';

export interface Letter {
  _id: string;
  authorId: string;
  recipientId: string;
  promptCategory: LetterMood;
  title: string;
  /** Null while the letter is sealed: the server does not send words nobody has opened. */
  body: string | null;
  isOpened: boolean;
  openedAt?: string;
  createdAt: string;
}

export interface DailyAnswer {
  userId: string;
  answeredAt: string;
  answer: string | null;
}

export interface DailyQuestion {
  _id: string;
  question: string;
  dateKey: string;
  answers: DailyAnswer[];
}

export interface DailyQuestionData {
  today: DailyQuestion;
  history: DailyQuestion[];
}

export interface AppNotification {
  _id: string;
  type: 'message' | 'call' | 'game' | 'pairing' | 'anniversary' | 'gift';
  title: string;
  body: string;
  data?: { giftType?: string; gameType?: string };
  isRead: boolean;
  createdAt: string;
}
