import { useEffect, useState } from 'react';
import type { StudentAccount } from '../types';
import { CheckCircle2, Pause, Play, RotateCcw, Snowflake, Sparkles, Timer } from 'lucide-react';

interface FocusViewProps {
  account: StudentAccount;
}

const MODES = [
  { modeKey: 'focus', label: 'Deep Focus', minutes: 25 },
  { modeKey: 'short', label: 'Short Break', minutes: 5 },
  { modeKey: 'long', label: 'Long Break', minutes: 15 },
];

export function FocusView({ account }: FocusViewProps) {
  const [modeKey, setModeKey] = useState<'focus' | 'short' | 'long'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [intention, setIntention] = useState('');
  const [showCelebration, setShowCelebration] = useState(false);
  const [completedCount, setCompletedCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(`harbor_focus_count_${account['id']}`);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const activeMode = MODES.find((m) => m.modeKey === modeKey) ?? MODES[0];
  const totalSeconds = activeMode.minutes * 60;
  const elapsedFraction = Math.min(1, Math.max(0, (totalSeconds - secondsLeft) / totalSeconds));
  const meltedPercent = Math.round(elapsedFraction * 100);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setShowCelebration(true);
          setCompletedCount((c) => {
            const next = c + 1;
            try {
              localStorage.setItem(`harbor_focus_count_${account['id']}`, String(next));
            } catch {
              // ignore
            }
            return next;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, account]);

  const handleModeChange = (nextKey: 'focus' | 'short' | 'long') => {
    const found = MODES.find((m) => m.modeKey === nextKey) ?? MODES[0];
    setIsRunning(false);
    setShowCelebration(false);
    setModeKey(nextKey);
    setSecondsLeft(found.minutes * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  // 3D Ice Cube bottom-anchored scaling (sits on coaster at y=162)
  const iceScaleY = Math.max(0.08, 1 - elapsedFraction * 0.92);
  const iceScaleX = Math.max(0.32, 1 - elapsedFraction * 0.65);
  const puddleRx = 34 + elapsedFraction * 46;
  const puddleRy = 10 + elapsedFraction * 12;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {showCelebration && (
        <div className="rounded-3xl p-4 sm:p-5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg flex items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <div>
              <p className="font-bold text-sm sm:text-base">
                Session Complete! Poora Ice Cube melt ho gaya 🧊✨
              </p>
              <p className="text-xs text-emerald-50">
                Shabash! Thoda paani piyo aur 2 minute aankhon ko rest do.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowCelebration(false)}
            className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Timer Controls */}
        <div className="harbor-surface rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                <Timer className="w-4 h-4" />
                <span>Study Focus Sprint</span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{completedCount} Done</span>
              </span>
            </div>

            <div className="flex gap-2">
              {Array.from(MODES, (m) => (
                <button
                  key={m.modeKey}
                  type="button"
                  onClick={() => handleModeChange(m.modeKey as 'focus' | 'short' | 'long')}
                  className={`flex-1 py-2.5 px-3 rounded-2xl text-xs font-bold transition-all ${
                    modeKey === m.modeKey
                      ? 'bg-[#FF5B00] text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70'
                  }`}
                >
                  {m.label} ({m.minutes}m)
                </button>
              ))}
            </div>
          </div>

          <div className="py-6 text-center">
            <div className="text-6xl sm:text-7xl font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white">
              {mins}:{secs}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              {isRunning ? 'Focus mode ON — phone side mein rakh do' : 'Start dabao aur ek goal lock karo'}
            </p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              value={intention}
              onChange={(e) => setIntention(e.currentTarget.value)}
              placeholder="Aaj is sprint mein kya finish karna hai? (e.g., Physics Ch-3)"
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FF5B00]/40"
            />

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowCelebration(false);
                  setIsRunning((prev) => !prev);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#FF5B00] hover:bg-[#e55200] text-white font-bold text-sm shadow-lg shadow-orange-500/25 transition-all"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setShowCelebration(false);
                  setSecondsLeft(activeMode.minutes * 60);
                }}
                className="px-4 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: 3D Isometric Ice Melt on Coaster */}
        <div className="harbor-surface rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-sky-600 dark:text-sky-400">
              <Snowflake className="w-4 h-4" />
              <span>3D Ice Melt Visualizer</span>
            </div>
            <span className="px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 text-xs font-bold tabular-nums">
              {meltedPercent}% melted
            </span>
          </div>

          <div className="my-4 flex items-center justify-center">
            <svg viewBox="0 0 240 210" className="w-64 h-56 drop-shadow-sm">
              <defs>
                <linearGradient id="coasterTop" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>
                <linearGradient id="iceFront" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.88" />
                </linearGradient>
                <linearGradient id="iceSide" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#0369a1" stopOpacity="0.85" />
                </linearGradient>
                <linearGradient id="iceTop" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.85" />
                </linearGradient>
              </defs>

              {/* 3D Slate Coaster Base */}
              <ellipse cx="120" cy="176" rx="92" ry="20" fill="#94a3b8" opacity="0.35" />
              <ellipse cx="120" cy="170" rx="88" ry="18" fill="#64748b" />
              <ellipse cx="120" cy="165" rx="88" ry="18" fill="url(#coasterTop)" stroke="#cbd5e1" strokeWidth="1.5" />

              {/* Glossy Melted Puddle */}
              <ellipse
                cx="120"
                cy="163"
                rx={puddleRx}
                ry={puddleRy}
                fill="#38bdf8"
                opacity={0.35 + elapsedFraction * 0.4}
              />
              <ellipse
                cx="114"
                cy="161"
                rx={puddleRx * 0.55}
                ry={puddleRy * 0.45}
                fill="#e0f2fe"
                opacity="0.55"
              />

              {/* Bottom-anchored 3D Isometric Ice Cube */}
              <g transform={`translate(120, 162) scale(${iceScaleX}, ${iceScaleY}) translate(-120, -162)`}>
                {/* Left/Front Face */}
                <polygon
                  points="76,78 120,96 120,162 76,144"
                  fill="url(#iceFront)"
                  stroke="#e0f2fe"
                  strokeWidth="1.2"
                />
                {/* Right Face */}
                <polygon
                  points="120,96 164,78 164,144 120,162"
                  fill="url(#iceSide)"
                  stroke="#bae6fd"
                  strokeWidth="1.2"
                />
                {/* Top Face */}
                <polygon
                  points="120,60 164,78 120,96 76,78"
                  fill="url(#iceTop)"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
                {/* Internal Frost Cracks & Bubbles */}
                <path d="M88,92 L106,112 L98,132" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity="0.65" />
                <circle cx="138" cy="114" r="3" fill="#ffffff" opacity="0.55" />
                <circle cx="102" cy="128" r="2" fill="#ffffff" opacity="0.5" />
              </g>

              {/* Falling droplet when running */}
              {isRunning && secondsLeft > 0 && (
                <circle cx="145" cy="148" r="2.6" fill="#38bdf8">
                  <animate attributeName="cy" values="125;160" dur="1.4s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0" dur="1.4s" repeatCount="indefinite" />
                </circle>
              )}
            </svg>
          </div>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            {secondsLeft === 0
              ? 'Ice cube poori tarah melt ho gaya! Great sprint.'
              : isRunning
              ? 'Jaise-jaise time beetega, ice cube coaster par melt hota jayega.'
              : 'Press Start Focus to begin melting the ice cube.'}
          </p>
        </div>
      </div>
    </div>
  );
}
