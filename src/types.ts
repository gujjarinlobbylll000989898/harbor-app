export type ThemeMode = 'dark' | 'light';
export type LanguageMode = 'en' | 'hinglish';

export type AppTab =
  | 'chat'
  | 'breathe'
  | 'mood'
  | 'focus'
  | 'journal'
  | 'sounds'
  | 'resources'
  | 'mentor';

export type GradeOption = '' | 'IX' | 'X' | 'XI' | 'XII';

export interface StudentAccount {
  id: string;
  anonymousId: string;
  fullName: string;
  grade: GradeOption;
  school: string;
  email: string;
  salt: string;
  passwordHash: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyEmail: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  crisisFlag?: boolean;
  language?: LanguageMode;
}

export interface CrisisAlertResponse {
  ok: boolean;
  mode: 'email_sent' | 'cooldown' | 'missing_email' | 'error';
  cooldownRemainingSeconds?: number;
  message: string;
  recordedAt: string;
}

export interface MoodEntry {
  id: string;
  dateKey: string; // YYYY-MM-DD in local time
  score: 1 | 2 | 3 | 4 | 5;
  label: string;
  note: string;
  context: string;
  timestamp: string;
}

export interface FocusSession {
  id: string;
  mode: 'focus' | 'short' | 'long';
  durationMinutes: number;
  intention: string;
  completedAt: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  moodTint: string;
  createdAt: string;
  updatedAt: string;
}

export interface BreathingStats {
  totalCycles: number;
  todayDateKey: string;
  todayCycles: number;
  lastSessionAt?: string;
}

export interface MentorHandoffRecord {
  id: string;
  referenceCode: string;
  anonymousId: string;
  topic: string;
  preferredWindow: string;
  generalNote: string;
  createdAt: string;
}

export type MusicSource = 'itunes' | 'audius';

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string;
  audioUrl: string;
  source: MusicSource;
  durationSec?: number;
}

export interface FavoriteTrack extends AudioTrack {
  addedAt: string;
}
