import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { BreathingStats, StudentAccount } from '../types';
import { getLocalDateKey } from '../utils/crypto';
import { loadBreathingStats, saveBreathingStats } from '../utils/storage';

interface BreatheViewProps {
  account: StudentAccount;
}

type BreathPhaseKey = 'inhale' | 'hold' | 'exhale';

interface PhaseConfig {
  key: BreathPhaseKey;
  label: string;
  guidance: string;
  durationSec: number;
  scale: number;
}

const PHASES: PhaseConfig[] = [
  {
    key: 'inhale',
    label: 'Inhale',
    guidance: 'Breathe in slowly through your nose',
    durationSec: 4,
    scale: 1.24,
  },
  {
    key: 'hold',
    label: 'Hold',
    guidance: 'Rest gently at the top of your breath',
    durationSec: 4,
    scale: 1.24,
  },
  {
    key: 'exhale',
    label: 'Exhale',
    guidance: 'Let your shoulders drop as you breathe out',
    durationSec: 6,
    scale: 0.78,
  },
];

function playSoftChime(freq: number) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.72);
    setTimeout(() => {
      void ctx.close();
    }, 850);
  } catch {
    // Ignore audio context restriction errors
  }
}

export const BreatheView: React.FC<BreatheViewProps> = ({ account }) => {
  const [stats, setStats] = useState<BreathingStats>(() =>
    loadBreathingStats(account.anonymousId)
  );
  const [isRunning, setIsRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PHASES[0].durationSec);
  const [sessionCycles, setSessionCycles] = useState(0);
  const [chimeEnabled, setChimeEnabled] = useState(true);

  const phaseIndexRef = useRef(0);
  const chimeRef = useRef(chimeEnabled);
  chimeRef.current = chimeEnabled;

  useEffect(() => {
    setStats(loadBreathingStats(account.anonymousId));
  }, [account.anonymousId]);

  useEffect(() => {
    saveBreathingStats(account.anonymousId, stats);
  }, [account.anonymousId, stats]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) {
          return prev - 1;
        }
        const currentIdx = phaseIndexRef.current;
        const nextIdx = (currentIdx + 1) % PHASES.length;
        phaseIndexRef.current = nextIdx;
        setPhaseIndex(nextIdx);

        if (chimeRef.current) {
          const freqs = [396, 432, 329.63];
          playSoftChime(freqs[nextIdx]);
        }

        // Completed a full 4-4-6 cycle when wrapping back to inhale
        if (nextIdx === 0) {
          setSessionCycles((c) => c + 1);
          setStats((prevStats) => {
            const today = getLocalDateKey();
            const isSameDay = prevStats.todayDateKey === today;
            return {
              totalCycles: prevStats.totalCycles + 1,
              todayDateKey: today,
              todayCycles: (isSameDay ? prevStats.todayCycles : 0) + 1,
              lastSessionAt: new Date().toISOString(),
            };
          });
        }

        return PHASES[nextIdx].durationSec;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  const currentPhase = PHASES[phaseIndex];

  const handleToggle = () => {
    if (!isRunning && chimeEnabled) {
      playSoftChime(396);
    }
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    phaseIndexRef.current = 0;
    setPhaseIndex(0);
    setSecondsLeft(PHASES[0].durationSec);
    setSessionCycles(0);
  };

  const orbScale = isRunning ? currentPhase.scale : 0.94;
  const orbTransitionSec = isRunning
    ? currentPhase.key === 'hold'
      ? 0.4
      : currentPhase.durationSec
    : 0.6;

  return (
    <div className="max-w-4xl mx-auto w-full space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/8 dark:border-white/8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#182226] dark:text-[#ECF2F7]">
            Guided 4-4-6 Breathing
          </h1>
          <p className="text-sm text-[#526066] dark:text-[#94A3B8] mt-1">
            Inhale for 4 seconds, hold for 4, and exhale slowly for 6 to steady a racing mind.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setChimeEnabled((prev) => !prev)}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium harbor-surface text-[#334155] dark:text-[#CBD5E1] cursor-pointer whitespace-nowrap"
        >
          {chimeEnabled ? <Volume2 className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" /> : <VolumeX className="w-4 h-4 text-[#64748B]" />}
          <span>{chimeEnabled ? 'Soft Chime On' : 'Chime Muted'}</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Main Breathing Orb Stage */}
        <section className="lg:col-span-8 harbor-surface rounded-3xl p-8 sm:p-10 flex flex-col items-center justify-center min-h-[420px]">
          {/* Cadence Stepper */}
          <div className="flex items-center gap-6 text-xs font-medium mb-8">
            {PHASES.map((phase, idx) => {
              const active = idx === phaseIndex && isRunning;
              return (
                <div
                  key={phase.key}
                  className={`transition-colors ${
                    active
                      ? 'text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                      : 'text-[#64748B] dark:text-[#7D8DA1]'
                  }`}
                >
                  {phase.label} {phase.durationSec}s
                </div>
              );
            })}
          </div>

          {/* Visual Breathing Orb */}
          <div className="relative w-60 h-60 sm:w-64 sm:h-64 flex items-center justify-center">
            {/* Outer Ambient Halo */}
            <div
              style={{
                transform: `scale(${orbScale * 1.12})`,
                transition: `transform ${orbTransitionSec}s cubic-bezier(0.37, 0, 0.63, 1)`,
              }}
              className="absolute w-44 h-44 rounded-full bg-[#0F766E]/12 dark:bg-[#2DD4BF]/14 blur-xl pointer-events-none"
            />
            {/* Secondary Guide Ring */}
            <div
              style={{
                transform: `scale(${orbScale * 1.04})`,
                transition: `transform ${orbTransitionSec}s cubic-bezier(0.37, 0, 0.63, 1)`,
              }}
              className="absolute w-44 h-44 rounded-full border border-[#0F766E]/25 dark:border-[#2DD4BF]/30 pointer-events-none"
            />
            {/* Core Orb */}
            <div
              style={{
                transform: `scale(${orbScale})`,
                transition: `transform ${orbTransitionSec}s cubic-bezier(0.37, 0, 0.63, 1)`,
              }}
              className="w-40 h-40 rounded-full bg-gradient-to-br from-[#0F766E] via-[#14B8A6] to-[#0D9488] dark:from-[#2DD4BF] dark:via-[#14B8A6] dark:to-[#0F766E] shadow-2xl shadow-[#0F766E]/25 dark:shadow-[#2DD4BF]/20 flex flex-col items-center justify-center text-white dark:text-[#061217]"
            >
              <span className="text-xs font-semibold uppercase tracking-widest opacity-90">
                {isRunning ? currentPhase.label : 'Ready'}
              </span>
              <span className="font-mono text-4xl font-semibold tabular-nums mt-1">
                {secondsLeft}
              </span>
            </div>
          </div>

          <p className="mt-8 text-sm sm:text-base text-[#334155] dark:text-[#CBD5E1] text-center min-h-[24px]">
            {isRunning
              ? currentPhase.guidance
              : 'Press Start and follow the gentle rhythm of the orb.'}
          </p>

          {/* Controls */}
          <div className="mt-7 flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggle}
              className="px-6 py-3 rounded-xl font-semibold text-sm bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pause' : 'Start Session'}</span>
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

        {/* Cycle Counter & Practice Notes */}
        <aside className="lg:col-span-4 flex flex-col gap-5">
          <div className="harbor-surface rounded-3xl p-6 space-y-5">
            <h2 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
              Cycle Progress
            </h2>

            <div className="space-y-4">
              <div className="flex items-baseline justify-between pb-3 border-b border-black/8 dark:border-white/8">
                <span className="text-xs text-[#526066] dark:text-[#94A3B8]">Current Session</span>
                <span className="font-mono text-2xl font-semibold tabular-nums text-[#0F766E] dark:text-[#2DD4BF]">
                  {sessionCycles}
                </span>
              </div>

              <div className="flex items-baseline justify-between pb-3 border-b border-black/8 dark:border-white/8">
                <span className="text-xs text-[#526066] dark:text-[#94A3B8]">Cycles Today</span>
                <span className="font-mono text-2xl font-semibold tabular-nums text-[#182226] dark:text-[#ECF2F7]">
                  {stats.todayCycles}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-xs text-[#526066] dark:text-[#94A3B8]">All-Time Cycles</span>
                <span className="font-mono text-2xl font-semibold tabular-nums text-[#D97706] dark:text-[#F59E0B]">
                  {stats.totalCycles}
                </span>
              </div>
            </div>
          </div>

          <div className="harbor-surface-subtle rounded-3xl p-6 space-y-3 text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed flex-1">
            <h3 className="text-sm font-semibold text-[#182226] dark:text-[#ECF2F7]">
              Why 4-4-6 works
            </h3>
            <p>
              Extending your exhale to 6 seconds stimulates the vagus nerve, gently telling your body that you are safe and easing exam jitters or late-night restlessness.
            </p>
            <p>
              Even 4 full cycles take less than one minute.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
