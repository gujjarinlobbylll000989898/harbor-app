import { useState } from 'react';
import type { StudentAccount } from '../types';
import { Calendar, Smile, Sparkles, TrendingUp } from 'lucide-react';

interface MoodViewProps {
  account: StudentAccount;
}

interface StoredMood {
  entryKey: string;
  dateKey: string;
  score: number;
  label: string;
  note: string;
  context: string;
  timestamp: string;
}

const MOOD_OPTIONS = [
  { score: 1, emoji: '😔', label: 'Low', color: 'bg-rose-400', badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300' },
  { score: 2, emoji: '😕', label: 'Meh', color: 'bg-amber-400', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' },
  { score: 3, emoji: '😌', label: 'Calm', color: 'bg-sky-400', badge: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300' },
  { score: 4, emoji: '🙂', label: 'Good', color: 'bg-emerald-400', badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' },
  { score: 5, emoji: '🤩', label: 'Great', color: 'bg-violet-500', badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300' },
];

export function MoodView({ account }: MoodViewProps) {
  const storageKey = `harbor_mood_entries_v1_${account['id']}`;
  const [entries, setEntries] = useState<StoredMood[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [selectedScore, setSelectedScore] = useState<number>(4);
  const [note, setNote] = useState('');
  const [contextTag, setContextTag] = useState('Study');

  const handleSaveMood = () => {
    const option = MOOD_OPTIONS.find((m) => m.score === selectedScore) ?? MOOD_OPTIONS[3];
    const now = new Date();
    const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const newItem: StoredMood = {
      entryKey: `mood_${[invalid URL]()}`,
      dateKey,
      score: option.score,
      label: option.label,
      note: note.trim() || 'Checked in with Harbor',
      context: contextTag,
      timestamp: now.toISOString(),
    };
    const updated = [newItem, ...entries].slice(0, 60);
    setEntries(updated);
    setNote('');
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Build 7-day heatmap
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayLabel = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dayEntries = entries.filter((e) => e.dateKey === key);
    const avgScore =
      dayEntries.length > 0
        ? Math.round(dayEntries.reduce((acc, cur) => acc + cur.score, 0) / dayEntries.length)
        : 0;
    const moodMeta = MOOD_OPTIONS.find((m) => m.score === avgScore);
    return { key, dayLabel, avgScore, moodMeta };
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 7-Day Mood Color Wave */}
      <div className="harbor-surface rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-violet-600 dark:text-violet-400">
              <TrendingUp className="w-4 h-4" />
              <span>7-Day Emotional Color Wave</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
              Mood Tracker
            </h1>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {entries.length} Total Logs
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-3 pt-2">
          {Array.from(last7Days, (day) => {
            const barHeight = day.avgScore > 0 ? `${day.avgScore * 20}%` : '14%';
            return (
              <div key={day.key} className="flex flex-col items-center gap-2">
                <div className="w-full h-28 rounded-2xl bg-slate-100/90 dark:bg-slate-800/70 p-1.5 flex items-end justify-center overflow-hidden">
                  <div
                    style={{ height: barHeight }}
                    className={`w-full rounded-xl transition-all duration-500 ${
                      day.moodMeta ? day.moodMeta.color : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                </div>
                <span className="text-lg leading-none">{day.moodMeta ? day.moodMeta.emoji : '·'}</span>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {day.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Log Mood Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="harbor-surface rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Smile className="w-4 h-4 text-[#FF5B00]" />
            <span>Abhi kaisa lag raha hai?</span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {Array.from(MOOD_OPTIONS, (opt) => {
              const active = selectedScore === opt.score;
              return (
                <button
                  key={opt.score}
                  type="button"
                  onClick={() => setSelectedScore(opt.score)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all ${
                    active
                      ? 'bg-[#FF5B00]/10 border-[#FF5B00] scale-105 shadow-sm'
                      : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            {Array.from(['Study', 'Exams', 'Family', 'Friends', 'Sleep'], (tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setContextTag(tag)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                  contextTag === tag
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.currentTarget.value)}
            rows={3}
            placeholder="Ek chhota note likho (optional)..."
            className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FF5B00]/40"
          />

          <button
            type="button"
            onClick={handleSaveMood}
            className="w-full py-3 rounded-2xl bg-[#FF5B00] hover:bg-[#e55200] text-white font-bold text-sm shadow-md shadow-orange-500/20 transition-all"
          >
            Save Mood Check-In
          </button>
        </div>

        {/* Recent History / Empty State */}
        <div className="harbor-surface rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Calendar className="w-4 h-4 text-violet-500" />
            <span>Recent Check-Ins</span>
          </div>

          {entries.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-50 dark:bg-violet-950/40 flex items-center justify-center text-violet-500">
                <Sparkles className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Abhi koi mood log nahi hai
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Left side se apna pehla mood check-in save karo, aur upar 7-day color wave live update hogi.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {Array.from(entries.slice(0, 10), (item) => {
                const meta = MOOD_OPTIONS.find((m) => m.score === item.score) ?? MOOD_OPTIONS[2];
                return (
                  <div
                    key={item.entryKey}
                    className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 flex items-start gap-3"
                  >
                    <span className="text-2xl leading-none mt-0.5">{meta.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${meta.badge}`}>
                          {item.label} • {item.context}
                        </span>
                        <span className="text-[11px] text-slate-400">{item.dateKey}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 break-words">
                        {item.note}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
