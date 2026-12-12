import type {
  BreathingStats,
  ChatMessage,
  FavoriteTrack,
  FocusSession,
  JournalEntry,
  LanguageMode,
  MentorHandoffRecord,
  MoodEntry,
  StudentAccount,
  ThemeMode,
} from '../types';
import { getLocalDateKey } from './crypto';

const KEYS = {
  accounts: 'harbor_accounts_v1',
  sessionEmail: 'harbor_session_email_v1',
  theme: 'harbor_theme',
  language: 'harbor_language_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

// Theme & Language
export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEYS.theme);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignore
  }
}

export function loadLanguage(): LanguageMode {
  try {
    const saved = localStorage.getItem(KEYS.language);
    return saved === 'hinglish' ? 'hinglish' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(lang: LanguageMode): void {
  try {
    localStorage.setItem(KEYS.language, lang);
  } catch {
    // Ignore
  }
}

// Accounts & Session
export function loadAccounts(): StudentAccount[] {
  return safeRead<StudentAccount[]>(KEYS.accounts, []);
}

export function saveAccounts(accounts: StudentAccount[]): void {
  safeWrite(KEYS.accounts, accounts);
}

export function loadSessionEmail(): string | null {
  try {
    return localStorage.getItem(KEYS.sessionEmail);
  } catch {
    return null;
  }
}

export function saveSessionEmail(email: string | null): void {
  try {
    if (email) {
      localStorage.setItem(KEYS.sessionEmail, email.toLowerCase());
    } else {
      localStorage.removeItem(KEYS.sessionEmail);
    }
  } catch {
    // Ignore
  }
}

// Per-student Chat History
export function loadChatHistory(anonymousId: string): ChatMessage[] {
  return safeRead<ChatMessage[]>(`harbor_chat_${anonymousId}`, []);
}

export function saveChatHistory(anonymousId: string, messages: ChatMessage[]): void {
  safeWrite(`harbor_chat_${anonymousId}`, messages.slice(-60));
}

// Per-student Mood Entries
export function loadMoodEntries(anonymousId: string): MoodEntry[] {
  return safeRead<MoodEntry[]>(`harbor_mood_${anonymousId}`, []);
}

export function saveMoodEntries(anonymousId: string, entries: MoodEntry[]): void {
  safeWrite(`harbor_mood_${anonymousId}`, entries);
}

// Per-student Focus Sessions
export function loadFocusSessions(anonymousId: string): FocusSession[] {
  return safeRead<FocusSession[]>(`harbor_focus_${anonymousId}`, []);
}

export function saveFocusSessions(anonymousId: string, sessions: FocusSession[]): void {
  safeWrite(`harbor_focus_${anonymousId}`, sessions.slice(0, 100));
}

// Per-student Private Journal (never sent to AI or backend)
export function loadJournalEntries(anonymousId: string): JournalEntry[] {
  return safeRead<JournalEntry[]>(`harbor_journal_${anonymousId}`, []);
}

export function saveJournalEntries(anonymousId: string, entries: JournalEntry[]): void {
  safeWrite(`harbor_journal_${anonymousId}`, entries);
}

// Per-student Breathing Stats
export function loadBreathingStats(anonymousId: string): BreathingStats {
  const today = getLocalDateKey();
  const saved = safeRead<BreathingStats>(`harbor_breathe_${anonymousId}`, {
    totalCycles: 0,
    todayDateKey: today,
    todayCycles: 0,
  });
  if (saved.todayDateKey !== today) {
    return {
      ...saved,
      todayDateKey: today,
      todayCycles: 0,
    };
  }
  return saved;
}

export function saveBreathingStats(anonymousId: string, stats: BreathingStats): void {
  safeWrite(`harbor_breathe_${anonymousId}`, stats);
}

// Per-student Mentor Handoff History
export function loadMentorHandoffs(anonymousId: string): MentorHandoffRecord[] {
  return safeRead<MentorHandoffRecord[]>(`harbor_handoffs_${anonymousId}`, []);
}

export function saveMentorHandoffs(anonymousId: string, records: MentorHandoffRecord[]): void {
  safeWrite(`harbor_handoffs_${anonymousId}`, records);
}

// Per-student Favorite Audio Tracks
export function loadFavoriteTracks(anonymousId: string): FavoriteTrack[] {
  const items = safeRead<unknown[]>(`harbor_fav_tracks_${anonymousId}`, []);
  return items.filter(
    (item): item is FavoriteTrack =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as FavoriteTrack).audioUrl === 'string' &&
      (item as FavoriteTrack).audioUrl.startsWith('https://') &&
      typeof (item as FavoriteTrack).title === 'string'
  );
}

export function saveFavoriteTracks(anonymousId: string, tracks: FavoriteTrack[]): void {
  safeWrite(`harbor_fav_tracks_${anonymousId}`, tracks.slice(0, 40));
}
