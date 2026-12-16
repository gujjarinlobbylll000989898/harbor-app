import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Snowflake, CheckCircle2, Trash2 } from 'lucide-react';
import type { FocusSession, StudentAccount } from '../types';

interface FocusViewProps {
  account: StudentAccount;
}

type TimerMode = 'focus' | 'short' | 'long';

const MODE_CONFIG: Record<
  TimerMode,
  { label: string; minutes: number; accent: string }
> = {
  focus: { label: 'Deep Focus (25m)', minutes: 25, accent: '#FF5B00' },
  short: { label: 'Short Break (5m)', minutes: 5, accent: '#0EA5E9' },
  long: { label: 'Long Break (15m)', minutes: 15, accent: '#7C3AED' },
};

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export const FocusView: React.FC<FocusViewProps> = ({ account }) => {
  const storageKey = `harbor_focus_sessions_${account.anonymousId}`;

  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(MODE_CONFIG.focus.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [intention, setIntention] = useState('');
  const [sessions, setSessions] = useState<FocusSession[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as FocusSession[]) : [];
    } catch {
      return [];
    }
  });

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(sessions));
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, sessions]);

  const totalSeconds = MODE_CONFIG[mode].minutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const meltProgress = totalSeconds > 0 ? Math.min(1, elapsedSeconds / totalSeconds) : 0;
  const meltPercent = Math.round(meltProgress * 100);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          const completed: FocusSession = {
            id: crypto.randomUUID(),
            mode,
            durationMinutes: MODE_CONFIG[mode].minutes,
            intention: intention.trim() || MODE_CONFIG[mode].label,
            completedAt: new Date().toISOString(),
          };
          setSessions((list) => [completed, ...list].slice(0, 12));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, mode, intention]);

  const handleSelectMode = (nextMode: TimerMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(MODE_CONFIG[nextMode].minutes * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(MODE_CONFIG[mode].minutes * 60);
  };

  const handleDeleteSession = (targetKey: string) => {
    setSessions((prev) => prev.filter((item) => item['id'] !== targetKey));
  };

  // Ice cube geometry transforms as it melts (1.0 -> 0.12)
  const iceScale = Math.max(0.12, 1 - meltProgress * 0.88);
  const iceTranslateY = meltProgress * 78;
  const puddleRx = 34 + meltProgress * 66;
  const puddleRy = 8 + meltProgress * 14;

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8 pb-8">
      <header className="pb-5 border-b border-black/8 dark:border-white/10">
        <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
          Focus Sanctuary
        </h1>
        <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
          One gentle sprint at a time—watch the ice cube melt as you stay focused.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Timer Controls */}
        <section className="lg:col-span-7 harbor-surface rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(MODE_CONFIG) as TimerMode[]).map((mKey) => {
              const active = mode === mKey;
              return (
                <button
                  key={mKey}
                  type="button"
                  onClick={() => handleSelectMode(mKey)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0F766E] text-white shadow-sm'
                      : 'harbor-surface-subtle text-[#475569] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
                  }`}
                >
                  {MODE_CONFIG[mKey].label}
                </button>
              );
            })}
          </div>

          <div className="text-center py-4 space-y-2">
            <div className="font-mono text-6xl sm:text-7xl font-extrabold tracking-tight tabular-nums text-[#182226] dark:text-[#ECF2F7]">
              {formatTimer(secondsLeft)}
            </div>
            <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              {isRunning
                ? 'Timer running — stay with one task'
                : secondsLeft === 0
                  ? 'Sprint complete! Take a breath.'
                  : 'Ready when you are'}
            </div>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              maxLength={100}
              placeholder="What are you working on? (e.g. Revise Chapter 4)"
              className="w-full px-4 py-2.5 rounded-xl harbor-surface-subtle text-sm text-[#182226] dark:text-[#ECF2F7] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#FF5B00]/40"
            />

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0) {
                    setSecondsLeft(MODE_CONFIG[mode].minutes * 60);
                  }
                  setIsRunning((prev) => !prev);
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-7 py-3 rounded-2xl text-sm font-bold bg-[#0F766E] text-white shadow-md hover:opacity-95 transition-opacity cursor-pointer"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" /> {secondsLeft === 0 ? 'Restart' : 'Start Focus'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl text-sm font-semibold harbor-surface-subtle text-[#475569] dark:text-[#CBD5E1] hover:text-[#182226] dark:hover:text-white cursor-pointer"
                aria-label="Reset timer"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
            </div>
          </div>
        </section>

        {/* Right: Real-Time Ice Melting Animation */}
        <section className="lg:col-span-5 harbor-surface rounded-3xl p-6 flex flex-col justify-between items-center text-center bg-gradient-to-b from-[#F0F9FF] via-[#FFFFFF] to-[#E0F2FE] dark:from-[#0C192C] dark:via-[#111827] dark:to-[#0B1324]">
          <div className="w-full flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
              <Snowflake className="w-4 h-4" /> Ice Melt Visualizer
            </span>
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] dark:bg-[#0284C7]/25 dark:text-[#7DD3FC]">
              {meltPercent}% melted
            </span>
          </div>

          {/* Animated SVG Ice Cube & Puddle */}
          <div className="relative w-full max-w-[240px] h-56 flex items-center justify-center my-2">
            <svg
              viewBox="0 0 220 200"
              className="w-full h-full overflow-visible"
              role="img"
              aria-label={`Ice cube ${meltPercent}% melted`}
            >
              <defs>
                <linearGradient id="iceFront" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#0284C7" stopOpacity="0.82" />
                </linearGradient>
                <linearGradient id="iceTop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="puddleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#0EA5E9" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.45" />
                </linearGradient>
              </defs>

              {/* Expanding Water Puddle */}
              <ellipse
                cx="110"
                cy="168"
                rx={puddleRx}
                ry={puddleRy}
                fill="url(#puddleGrad)"
                className="transition-all duration-700"
              />
              <ellipse
                cx="110"
                cy="167"
                rx={puddleRx * 0.65}
                ry={puddleRy * 0.55}
                fill="#E0F2FE"
                opacity="0.45"
                className="transition-all duration-700"
              />

              {/* Falling Water Droplets while Timer Runs */}
              {isRunning && meltProgress < 0.98 && (
                <g>
                  <circle cx="96" cy="142" r="2.6" fill="#38BDF8" opacity="0.85">
                    <animate
                      attributeName="cy"
                      values="128;166"
                      dur="1.3s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.9;0"
                      dur="1.3s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle cx="126" cy="146" r="2.2" fill="#7DD3FC" opacity="0.85">
                    <animate
                      attributeName="cy"
                      values="132;166"
                      dur="1.7s"
                      begin="0.6s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.9;0"
                      dur="1.7s"
                      begin="0.6s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </g>
              )}

              {/* Shrinking 3D Faceted Ice Cube */}
              <g
                transform={`translate(110, ${88 + iceTranslateY}) scale(${iceScale}) translate(-110, -88)`}
                className="transition-transform duration-700 ease-out"
                style={{ opacity: meltProgress >= 0.99 ? 0.15 : 1 }}
              >
                {/* Main Front Face */}
                <rect
                  x="64"
                  y="62"
                  width="92"
                  height="92"
                  rx="16"
                  fill="url(#iceFront)"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                {/* Top Gloss Facet */}
                <polygon
                  points="76,62 144,62 154,48 86,48"
                  fill="url(#iceTop)"
                  opacity="0.9"
                />
                {/* Inner Frost Shine */}
                <path
                  d="M78 78 L98 78 L80 112 Z"
                  fill="#FFFFFF"
                  opacity="0.55"
                />
                <circle cx="136" cy="84" r="4" fill="#FFFFFF" opacity="0.7" />
              </g>
            </svg>
          </div>

          <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
            {meltProgress >= 1
              ? 'Ice completely melted — great focus session!'
              : isRunning
                ? 'Melting gently as your focus sprint progresses...'
                : 'Press Start Focus to begin melting the ice cube.'}
          </p>
        </section>
      </div>

      {/* Completed Sessions Log */}
      {sessions.length > 0 && (
        <section className="harbor-surface rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-xl text-[#182226] dark:text-[#ECF2F7]">
            Recent Completed Sprints
          </h2>
          <div className="space-y-2">
            {Array.from(sessions, (item) => {
              const itemKey = String(item['id']);
              return (
                <div
                  key={itemKey}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl harbor-surface-subtle"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7] truncate">
                        {item.intention}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                        {item.durationMinutes} min ·{' '}
                        {new Date(item.completedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSession(itemKey)}
                    className="p-1.5 text-[#64748B] hover:text-rose-500 cursor-pointer"
                    aria-label="Delete session"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
