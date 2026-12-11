import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react';
import type { FocusSession, StudentAccount } from '../types';
import { getLocalDateKey } from '../utils/crypto';
import { loadFocusSessions, saveFocusSessions } from '../utils/storage';

interface FocusViewProps {
  account: StudentAccount;
}

type FocusModeKey = 'focus' | 'short' | 'long';

const PRESETS: { key: FocusModeKey; label: string; minutes: number }[] = [
  { key: 'focus', label: '25m Focus', minutes: 25 },
  { key: 'short', label: '5m Break', minutes: 5 },
  { key: 'long', label: '15m Long Break', minutes: 15 },
];

function playCompletionBell() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.22;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.95);
    });
    setTimeout(() => {
      void ctx.close();
    }, 1500);
  } catch {
    // Ignore audio context errors
  }
}

export const FocusView: React.FC<FocusViewProps> = ({ account }) => {
  const [sessions, setSessions] = useState<FocusSession[]>(() =>
    loadFocusSessions(account.anonymousId)
  );
  const [mode, setMode] = useState<FocusModeKey>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [intention, setIntention] = useState('');
  const [justFinished, setJustFinished] = useState(false);

  const modeRef = useRef(mode);
  const intentionRef = useRef(intention);
  modeRef.current = mode;
  intentionRef.current = intention;

  useEffect(() => {
    setSessions(loadFocusSessions(account.anonymousId));
  }, [account.anonymousId]);

  useEffect(() => {
    saveFocusSessions(account.anonymousId, sessions);
  }, [account.anonymousId, sessions]);

  const activePreset = PRESETS.find((p) => p.key === mode) ?? PRESETS[0];
  const totalSeconds = activePreset.minutes * 60;

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        setIsRunning(false);
        setJustFinished(true);
        playCompletionBell();

        const currentPreset = PRESETS.find((p) => p.key === modeRef.current) ?? PRESETS[0];
        const completed: FocusSession = {
          id: crypto.randomUUID(),
          mode: currentPreset.key,
          durationMinutes: currentPreset.minutes,
          intention: intentionRef.current.trim() || currentPreset.label,
          completedAt: new Date().toISOString(),
        };
        setSessions((prevSessions) => [completed, ...prevSessions]);
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  const handleSelectMode = (nextMode: FocusModeKey) => {
    const preset = PRESETS.find((p) => p.key === nextMode) ?? PRESETS[0];
    setIsRunning(false);
    setJustFinished(false);
    setMode(nextMode);
    setSecondsLeft(preset.minutes * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setJustFinished(false);
    setSecondsLeft(totalSeconds);
  };

  const handleToggle = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(totalSeconds);
      setJustFinished(false);
    }
    setIsRunning((prev) => !prev);
  };

  const minutesDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secondsDisplay = String(secondsLeft % 60).padStart(2, '0');
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;

  // Circular SVG ring math
  const size = 250;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const todayStats = useMemo(() => {
    const todayKey = getLocalDateKey();
    const todayList = sessions.filter(
      (s) => getLocalDateKey(new Date(s.completedAt)) === todayKey
    );
    const totalMinutes = todayList.reduce((sum, s) => sum + s.durationMinutes, 0);
    return { count: todayList.length, totalMinutes };
  }, [sessions]);

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/8 dark:border-white/8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
            Focus Timer
          </h1>
          <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
            Work gently in one calm block at a time, then take a real break without guilt.
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm shrink-0">
          <div>
            <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Today</div>
            <div className="font-mono text-xl font-semibold tabular-nums text-[#0F766E] dark:text-[#2DD4BF]">
              {todayStats.totalMinutes} min
            </div>
          </div>
          <div className="h-8 w-px bg-black/10 dark:bg-white/10" />
          <div>
            <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Sessions Completed</div>
            <div className="font-mono text-xl font-semibold tabular-nums text-[#182226] dark:text-[#ECF2F7]">
              {sessions.length}
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Timer Ring Surface */}
        <section className="lg:col-span-7 harbor-surface rounded-3xl p-7 sm:p-9 flex flex-col items-center justify-center">
          {/* Segmented Mode Selector */}
          <div
            className="inline-flex p-1 rounded-xl harbor-surface-subtle mb-8"
            role="tablist"
            aria-label="Focus timer presets"
          >
            {PRESETS.map((preset) => (
              <button
                key={preset.key}
                type="button"
                role="tab"
                aria-selected={mode === preset.key}
                onClick={() => handleSelectMode(preset.key)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  mode === preset.key
                    ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                    : 'text-[#526066] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Circular Progress Ring */}
          <div className="relative flex items-center justify-center">
            <svg width={size} height={size} className="-rotate-90">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-black/8 dark:text-white/10"
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className={`transition-[stroke-dashoffset] duration-700 ease-out ${
                  mode === 'focus'
                    ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                    : 'text-[#D97706] dark:text-[#F59E0B]'
                }`}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-5xl font-semibold tabular-nums tracking-tight text-[#182226] dark:text-[#ECF2F7]">
                {minutesDisplay}:{secondsDisplay}
              </span>
              <span className="text-xs text-[#526066] dark:text-[#94A3B8] mt-2">
                {justFinished ? 'Session complete' : activePreset.label}
              </span>
            </div>
          </div>

          {/* Optional Single Intention */}
          <div className="w-full max-w-sm mt-7">
            <label htmlFor="focus-intention" className="sr-only">
              Session intention
            </label>
            <input
              id="focus-intention"
              type="text"
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              maxLength={80}
              placeholder="One small intention (e.g., Organic Chemistry notes)..."
              className="w-full px-4 py-2.5 rounded-xl text-sm text-center harbor-input"
            />
          </div>

          {/* Controls */}
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggle}
              className="px-6 py-3 rounded-xl font-semibold text-sm bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start Timer'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-3 rounded-xl font-medium text-sm border border-black/12 dark:border-white/12 text-[#475569] dark:text-[#CBD5E1] hover:bg-black/5 dark:hover:bg-white/5 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </section>

        {/* Completed Sessions History */}
        <aside className="lg:col-span-5 harbor-surface rounded-3xl p-6 flex flex-col">
          <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7] pb-4 border-b border-black/8 dark:border-white/8">
            Completed Sessions
          </h2>

          {sessions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 text-sm text-[#64748B] dark:text-[#94A3B8]">
              <p>Your finished focus and break sessions will be saved automatically here.</p>
            </div>
          ) : (
            <div className="mt-3 divide-y divide-black/8 dark:divide-white/8 overflow-y-auto max-h-[380px] pr-1">
              {sessions.slice(0, 20).map((session) => (
                <div key={session.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#182226] dark:text-[#ECF2F7] truncate">
                        {session.intention}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5 tabular-nums">
                        {new Date(session.completedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        ·{' '}
                        {new Date(session.completedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#0F766E] dark:text-[#2DD4BF] shrink-0">
                    {session.durationMinutes}m
                  </span>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
