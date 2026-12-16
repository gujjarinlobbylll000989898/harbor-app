import { useEffect, useState } from 'react';
import type { StudentAccount } from '../types';
import { Pause, Play, RotateCcw, Sparkles, Wind } from 'lucide-react';

interface BreatheViewProps {
  account: StudentAccount;
}

interface BreathPreset {
  presetKey: 'box' | 'relax' | 'exam';
  label: string;
  subtitle: string;
  inhale: number;
  hold: number;
  exhale: number;
  rest: number;
}

const PRESETS: BreathPreset[] = [
  { presetKey: 'box', label: 'Box Breathing', subtitle: '4s In • 4s Hold • 4s Out • 4s Rest', inhale: 4, hold: 4, exhale: 4, rest: 4 },
  { presetKey: 'relax', label: '4-7-8 Deep Calm', subtitle: '4s In • 7s Hold • 8s Out', inhale: 4, hold: 7, exhale: 8, rest: 0 },
  { presetKey: 'exam', label: '60s Exam Reset', subtitle: '3s In • 2s Hold • 5s Out', inhale: 3, hold: 2, exhale: 5, rest: 0 },
];

type Phase = 'inhale' | 'hold' | 'exhale' | 'rest';

export function BreatheView({ account }: BreatheViewProps) {
  const [presetKey, setPresetKey] = useState<'box' | 'relax' | 'exam'>('box');
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [cyclesDone, setCyclesDone] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(`harbor_breathe_cycles_${account['id']}`);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const activePreset = PRESETS.find((p) => p.presetKey === presetKey) ?? PRESETS[0];

  const selectPreset = (next: BreathPreset) => {
    setIsRunning(false);
    setPresetKey(next.presetKey);
    setPhase('inhale');
    setSecondsLeft(next.inhale);
  };

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        if (phase === 'inhale') {
          if (activePreset.hold > 0) {
            setPhase('hold');
            return activePreset.hold;
          }
          setPhase('exhale');
          return activePreset.exhale;
        }
        if (phase === 'hold') {
          setPhase('exhale');
          return activePreset.exhale;
        }
        if (phase === 'exhale') {
          if ([invalid URL] > 0) {
            setPhase('rest');
            return [invalid URL];
          }
          setCyclesDone((c) => {
            const updated = c + 1;
            try {
              localStorage.setItem(`harbor_breathe_cycles_${account['id']}`, String(updated));
            } catch {
              // ignore
            }
            return updated;
          });
          setPhase('inhale');
          return activePreset.inhale;
        }

        setCyclesDone((c) => {
          const updated = c + 1;
          try {
            localStorage.setItem(`harbor_breathe_cycles_${account['id']}`, String(updated));
          } catch {
            // ignore
          }
          return updated;
        });
        setPhase('inhale');
        return activePreset.inhale;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, phase, activePreset, account]);

  const orbScale =
    !isRunning
      ? 'scale-100'
      : phase === 'inhale'
      ? 'scale-125'
      : phase === 'hold'
      ? 'scale-125'
      : phase === 'exhale'
      ? 'scale-90'
      : 'scale-90';

  const orbColors =
    phase === 'inhale'
      ? 'from-sky-400 via-cyan-400 to-teal-300 shadow-sky-400/50'
      : phase === 'hold'
      ? 'from-violet-500 via-purple-400 to-fuchsia-400 shadow-violet-500/50'
      : phase === 'exhale'
      ? 'from-emerald-400 via-teal-400 to-cyan-300 shadow-emerald-400/50'
      : 'from-amber-300 via-orange-300 to-rose-300 shadow-amber-300/40';

  const phaseText =
    !isRunning
      ? 'Ready to Breathe'
      : phase === 'inhale'
      ? 'Breathe In Slowly'
      : phase === 'hold'
      ? 'Hold Gently'
      : phase === 'exhale'
      ? 'Breathe Out'
      : 'Soft Rest';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="harbor-surface rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF5B00] mb-1">
              <Wind className="w-4 h-4" />
              <span>Guided Breathing Studio</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Calm Your Nervous System
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 text-xs font-bold border border-violet-200/70 dark:border-violet-800/60">
            <Sparkles className="w-4 h-4" />
            <span>{cyclesDone} Cycles Completed</span>
          </div>
        </div>

        {/* Presets */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {Array.from(PRESETS, (p) => {
            const active = p.presetKey === presetKey;
            return (
              <button
                key={p.presetKey}
                type="button"
                onClick={() => selectPreset(p)}
                className={`text-left p-4 rounded-2xl border transition-all ${
                  active
                    ? 'bg-[#FF5B00] text-white border-[#FF5B00] shadow-md'
                    : 'bg-slate-50/80 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#FF5B00]/50'
                }`}
              >
                <div className="font-bold text-sm">{p.label}</div>
                <div className={`text-xs mt-1 ${active ? 'text-orange-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {p.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Glowing Concentric Aurora Orb */}
        <div className="relative py-12 flex flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-b from-slate-50 to-sky-50/60 dark:from-slate-900/80 dark:to-indigo-950/30 border border-slate-200/60 dark:border-slate-800/60">
          <div className="relative flex items-center justify-center w-64 h-64">
            {/* Outer soft halo */}
            <div
              className={`absolute w-56 h-56 rounded-full bg-gradient-to-tr ${orbColors} opacity-20 blur-2xl transition-transform duration-1000 ease-in-out ${orbScale}`}
            />
            {/* Middle ring */}
            <div
              className={`absolute w-48 h-48 rounded-full border-2 border-white/50 dark:border-white/20 bg-gradient-to-tr ${orbColors} opacity-35 transition-transform duration-1000 ease-in-out ${orbScale}`}
            />
            {/* Core glowing orb */}
            <div
              className={`relative w-36 h-36 rounded-full bg-gradient-to-br ${orbColors} shadow-2xl flex flex-col items-center justify-center text-white transition-transform duration-1000 ease-in-out ${orbScale}`}
            >
              <span className="text-4xl font-extrabold tabular-nums drop-shadow-sm">
                {secondsLeft}s
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider opacity-95 mt-1">
                {isRunning ? phase : 'Paused'}
              </span>
            </div>
          </div>

          <p className="mt-4 text-lg font-bold text-slate-800 dark:text-slate-100">
            {phaseText}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Orb ke expand aur shrink hone ke saath apni breath match karo.
          </p>

          <div className="flex items-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => setIsRunning((prev) => !prev)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#FF5B00] hover:bg-[#e55200] text-white font-bold text-sm shadow-lg shadow-orange-500/25 transition-all"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pause' : 'Start Breathing'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setPhase('inhale');
                setSecondsLeft(activePreset.inhale);
              }}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
