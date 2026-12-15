import React, { useEffect, useMemo, useState } from 'react';
import { Flame, Trash2 } from 'lucide-react';
import type { MoodEntry, StudentAccount } from '../types';
import { getLocalDateKey } from '../utils/crypto';
import { loadMoodEntries, saveMoodEntries } from '../utils/storage';

interface MoodViewProps {
  account: StudentAccount;
}

const MOOD_OPTIONS: {
  score: 1 | 2 | 3 | 4 | 5;
  emoji: string;
  label: string;
  description: string;
}[] = [
  { score: 5, emoji: '😌', label: 'Calm', description: 'Grounded & light' },
  { score: 4, emoji: '🙂', label: 'Steady', description: 'Managing okay' },
  { score: 3, emoji: '😓', label: 'Stretched', description: 'A bit drained' },
  { score: 2, emoji: '😔', label: 'Heavy', description: 'Low or tense' },
  { score: 1, emoji: '😢', label: 'Overwhelmed', description: 'Need gentleness' },
];

const CONTEXT_OPTIONS = ['Academics', 'Sleep', 'Family', 'Friends', 'Rest', 'Other'];

function getMoodEmoji(score: number): string {
  return MOOD_OPTIONS.find((m) => m.score === score)?.emoji ?? '🙂';
}

function computeStreak(entries: MoodEntry[]): number {
  if (entries.length === 0) return 0;
  const uniqueDates = new Set(entries.map((e) => e.dateKey));
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = getLocalDateKey(yesterday);

  // Streak stays alive if checked in today or yesterday
  const cursor = new Date(today);
  if (!uniqueDates.has(todayKey)) {
    if (!uniqueDates.has(yesterdayKey)) return 0;
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (uniqueDates.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export const MoodView: React.FC<MoodViewProps> = ({ account }) => {
  const [entries, setEntries] = useState<MoodEntry[]>(() =>
    loadMoodEntries(account.anonymousId)
  );
  const [selectedScore, setSelectedScore] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [context, setContext] = useState('Academics');
  const [note, setNote] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setEntries(loadMoodEntries(account.anonymousId));
  }, [account.anonymousId]);

  useEffect(() => {
    saveMoodEntries(account.anonymousId, entries);
  }, [account.anonymousId, entries]);

  const streak = useMemo(() => computeStreak(entries), [entries]);

  // Build 7-day rolling window ending today
  const sevenDaySeries = useMemo(() => {
    const days: { dateKey: string; dayLabel: string; avgScore: number | null; count: number }[] = [];
    const today = new Date();
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const key = getLocalDateKey(d);
      const dayEntries = entries.filter((e) => e.dateKey === key);
      const avg =
        dayEntries.length > 0
          ? Number(
              (
                dayEntries.reduce((sum, item) => sum + item.score, 0) /
                dayEntries.length
              ).toFixed(1)
            )
          : null;
      days.push({
        dateKey: key,
        dayLabel: d.toLocaleDateString(undefined, { weekday: 'short' }),
        avgScore: avg,
        count: dayEntries.length,
      });
    }
    return days;
  }, [entries]);

  const sevenDayAverage = useMemo(() => {
    const valid = sevenDaySeries.filter((d) => d.avgScore !== null);
    if (valid.length === 0) return null;
    const sum = valid.reduce((acc, d) => acc + (d.avgScore ?? 0), 0);
    return (sum / valid.length).toFixed(1);
  }, [sevenDaySeries]);

  const handleSaveCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const moodMeta = MOOD_OPTIONS.find((m) => m.score === selectedScore) ?? MOOD_OPTIONS[1];
    const newEntry: MoodEntry = {
      id: crypto.randomUUID(),
      dateKey: getLocalDateKey(),
      score: selectedScore,
      label: moodMeta.label,
      note: note.trim(),
      context,
      timestamp: new Date().toISOString(),
    };
    setEntries((prev) => [newEntry, ...prev]);
    setNote('');
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2400);
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  // SVG Chart Geometry
  const chartW = 560;
  const chartH = 210;
  const padX = 36;
  const padTop = 20;
  const padBottom = 34;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padTop - padBottom;

  const getX = (index: number) => padX + (index / 6) * innerW;
  const getY = (score: number) => padTop + innerH - ((score - 1) / 4) * innerH;

  const plottedPoints = sevenDaySeries
    .map((d, idx) =>
      d.avgScore !== null ? { x: getX(idx), y: getY(d.avgScore), ...d } : null
    )
    .filter((pt): pt is NonNullable<typeof pt> => pt !== null);

  const linePath =
    plottedPoints.length >= 2
      ? plottedPoints
          .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
          .join(' ')
      : '';

  const areaPath =
    plottedPoints.length >= 2
      ? `${linePath} L ${plottedPoints[plottedPoints.length - 1].x.toFixed(1)} ${(
          padTop + innerH
        ).toFixed(1)} L ${plottedPoints[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/8 dark:border-white/8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
            Mood Check-In
          </h1>
          <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
            Notice how your days are feeling—small daily check-ins reveal gentle patterns over time.
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm shrink-0">
          <div>
            <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Daily Streak</div>
            <div className="flex items-center gap-1.5 font-mono text-xl font-semibold tabular-nums text-[#D97706] dark:text-[#F59E0B]">
              <Flame className="w-4 h-4" />
              <span>{streak} {streak === 1 ? 'day' : 'days'}</span>
            </div>
          </div>
          <div className="h-8 w-px bg-black/10 dark:bg-white/10" />
          <div>
            <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">7-Day Average</div>
            <div className="font-mono text-xl font-semibold tabular-nums text-[#0F766E] dark:text-[#2DD4BF]">
              {sevenDayAverage ? `${sevenDayAverage} / 5` : '—'}
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Check-in Form */}
        <form
          onSubmit={handleSaveCheckIn}
          className="lg:col-span-5 harbor-surface rounded-3xl p-6 space-y-5"
        >
          <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
            How are you feeling right now?
          </h2>

          <div className="space-y-2">
            {MOOD_OPTIONS.map((option) => {
              const selected = selectedScore === option.score;
              return (
                <button
                  key={option.score}
                  type="button"
                  onClick={() => setSelectedScore(option.score)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-[#0F766E] bg-[#0F766E]/10 dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/12'
                      : 'border-black/8 dark:border-white/8 hover:border-black/20 dark:hover:border-white/20'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7] flex items-center gap-2">
                      <span aria-hidden="true" className="text-base">{option.emoji}</span>
                      <span>{option.label}</span>
                    </div>
                    <div className="text-xs text-[#526066] dark:text-[#94A3B8]">
                      {option.description}
                    </div>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#0F766E] dark:text-[#2DD4BF]">
                    {option.score}/5
                  </span>
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-2">
              Main influence
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CONTEXT_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setContext(tag)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    context === tag
                      ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                      : 'harbor-surface-subtle text-[#475569] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="mood-note"
              className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              One-line note <span className="font-normal text-[#64748B]">(optional)</span>
            </label>
            <input
              id="mood-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={180}
              placeholder="Finished two chapters, feeling a little lighter..."
              className="w-full px-3.5 py-2.5 rounded-xl text-sm harbor-input"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-5 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] transition-colors cursor-pointer"
          >
            {justSaved ? 'Check-In Saved' : 'Save Check-In'}
          </button>
        </form>

        {/* Right Column: 7-Day SVG Chart + Recent Log */}
        <div className="lg:col-span-7 space-y-6">
          <section className="harbor-surface rounded-3xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
                Last 7 Days
              </h2>
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                1 (Overwhelmed) — 5 (Calm)
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-auto min-w-[320px]"
                role="img"
                aria-label="7-day mood check-in trend chart"
              >
                <defs>
                  <linearGradient id="moodAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines (Scores 1 to 5) */}
                {[1, 2, 3, 4, 5].map((level) => {
                  const y = getY(level);
                  return (
                    <g key={level}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={chartW - padX}
                        y2={y}
                        stroke="currentColor"
                        strokeOpacity="0.1"
                        strokeDasharray="3 4"
                      />
                      <text
                        x={14}
                        y={y + 4}
                        className="fill-[#64748B] dark:fill-[#94A3B8] text-[10px] font-mono"
                      >
                        {level}
                      </text>
                    </g>
                  );
                })}

                {/* Area Fill */}
                {areaPath && (
                  <path
                    d={areaPath}
                    fill="url(#moodAreaGrad)"
                    className="text-[#0F766E] dark:text-[#2DD4BF]"
                  />
                )}

                {/* Trend Line */}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-[#0F766E] dark:text-[#2DD4BF]"
                  />
                )}

                {/* Day Labels & Data Points */}
                {sevenDaySeries.map((day, idx) => {
                  const x = getX(idx);
                  const y = day.avgScore !== null ? getY(day.avgScore) : null;
                  return (
                    <g key={day.dateKey}>
                      <text
                        x={x}
                        y={chartH - 10}
                        textAnchor="middle"
                        className="fill-[#64748B] dark:fill-[#94A3B8] text-[11px]"
                      >
                        {day.dayLabel}
                      </text>

                      {y !== null ? (
                        <g>
                          <circle
                            cx={x}
                            cy={y}
                            r="5.5"
                            className="fill-[#0F766E] dark:fill-[#2DD4BF] stroke-white dark:stroke-[#0B0F17]"
                            strokeWidth="2.5"
                          />
                          <text
                            x={x}
                            y={y - 11}
                            textAnchor="middle"
                            className="fill-[#182226] dark:fill-[#ECF2F7] text-[10px] font-mono font-semibold"
                          >
                            {day.avgScore}
                          </text>
                        </g>
                      ) : (
                        <circle
                          cx={x}
                          cy={padTop + innerH}
                          r="2.5"
                          className="fill-black/15 dark:fill-white/15"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {plottedPoints.length === 0 && (
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] text-center mt-2">
                Log your first check-in to begin plotting your 7-day rhythm.
              </p>
            )}
          </section>

          {/* Recent Entries */}
          <section className="harbor-surface rounded-3xl p-6">
            <h3 className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7] mb-4">
              Recent Check-Ins ({entries.length})
            </h3>

            {entries.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                No entries yet. Your check-ins stay private on this device.
              </p>
            ) : (
              <div className="divide-y divide-black/8 dark:divide-white/8 max-h-64 overflow-y-auto pr-1">
                {entries.slice(0, 12).map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-[#182226] dark:text-[#ECF2F7]">
                          {getMoodEmoji(item.score)} {item.label}
                        </span>
                        <span className="font-mono text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
                          {item.score}/5
                        </span>
                        <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                        <span className="text-[#64748B] dark:text-[#94A3B8]">{item.context}</span>
                        <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                        <span className="text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                          {new Date(item.timestamp).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          {new Date(item.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      {item.note && (
                        <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-1 leading-relaxed">
                          {item.note}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete mood entry"
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
