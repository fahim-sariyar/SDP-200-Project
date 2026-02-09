
export interface User {
  username: string;
  passwordHash: string;
}

export interface DiaryEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  emoji: string;
  aiInsight?: string;
  timestamp: number;
}

export enum Theme {
  LIGHT = 'light',
  DARK = 'dark'
}

export interface AppState {
  currentUser: string | null;
  theme: Theme;
  entries: DiaryEntry[];
}
