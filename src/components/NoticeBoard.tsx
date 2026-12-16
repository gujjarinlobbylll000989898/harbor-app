import { useState } from 'react';
import type { StudentAccount } from '../types';
import { Award, CheckCircle2, Circle, Gift, Pin, Plus, Star, Trash2, Trophy } from 'lucide-react';

interface NoticeBoardProps {
  account: StudentAccount;
  moodCount: number;
  breatheCount: number;
  focusCount: number;
}

interface DailyQuest {
  questKey: string;
  text: string;
  done: boolean;
}

const DEFAULT_QUESTS: DailyQuest[] = [
  { questKey: 'q1', text: 'Log today mood check-in', done: false },
  { questKey: 'q2', text: '1-minute Aurora Breathing session', done: false },
  { questKey: 'q3', text: 'Complete 1 Focus Sprint (25m)', done: false },
  { questKey: 'q4', text: 'Drink water & stretch for 2 mins', done: false },
];

export function NoticeBoard({ account, moodCount, breatheCount, focusCount }: NoticeBoardProps) {
  const todayKey = new Date().toISOString().slice(0, 10);
  const storageKey = `harbor_notice_board_v1_${account['id']}_${todayKey}`;
  const rewardKey = `harbor_self_reward_v1_${account['id']}`;

  const [quests, setQuests] = useState<DailyQuest[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : DEFAULT_QUESTS;
    } catch {
      return DEFAULT_QUESTS;
    }
  });

  const [newTask, setNewTask] = useState('');
  const [selfReward, setSelfReward] = useState<string>(() => {
    try {
      return localStorage.getItem(rewardKey) || '15 min guilt-free break & favourite song';
    } catch {
      return '15 min guilt-free break & favourite song';
    }
  });

  const saveQuests = (next: DailyQuest[]) => {
    setQuests(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const toggleQuest = (key: string) => {
    saveQuests(Array.from(quests, (q) => (q.questKey === key ? { ...q, done: !q.done } : q)));
  };

  const addQuest = () => {
    const trimmed = newTask.trim();
    if (!trimmed) return;
    saveQuests([...quests, { questKey: `q_${Date['now']()}`, text: trimmed, done: false }]);
    setNewTask('');
  };

  const removeQuest = (key: string) => {
    saveQuests(quests.filter((q) => q.questKey !== key));
  };

  const updateReward = (val: string) => {
    setSelfReward(val);
    try { localStorage.setItem(rewardKey, val); } catch { /* ignore */ }
  };

  const doneCount = quests.filter((q) => q.done).length;
  const totalCount = quests.length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const allDone = totalCount > 0 && doneCount === totalCount;
  const calmStars = doneCount * 10 + moodCount * 5 + breatheCount * 5 + focusCount * 15;

  const badges = [
    { label: 'Calm Starter', emoji: '🌱', unlocked: moodCount >= 1 || doneCount >= 1 },
    { label: 'Breath Master', emoji: '🌬️', unlocked: breatheCount >= 1 },
    { label: 'Ice Melter', emoji: '🧊', unlocked: focusCount >= 1 },
    { label: 'Daily Finisher', emoji: '🏆', unlocked: allDone },
  ];

  return (
    <div className="harbor-surface rounded-3xl p-5 sm:p-6 border border-amber-200/70 dark:border-amber-900/40 bg-gradient-to-br from-amber-50/60 via-white to-orange-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/20 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Pin className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Harbor Notice Board • Today's Quests</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Chhote daily tasks complete karke badges aur apna self-reward unlock karo.</p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/80 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold self-start sm:self-auto">
          <Star className="w-3.5 h-3.5 fill-current" /><span>{calmStars} Calm Stars</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>Daily Progress</span>
          <span>{doneCount}/{totalCount} Done ({progressPct}%)</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
          <div style={{ width: `${progressPct}%` }} className="h-full rounded-full bg-gradient-to-r from-[#FF5B00] to-amber-400 transition-all duration-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Pinned Tasks */}
        <div className="space-y-3">
          <div className="space-y-2">
            {Array.from(quests, (q) => (
              <div key={q.questKey} className={`flex items-center justify-between gap-2 p-2.5 rounded-2xl border transition-all ${q.done ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/50' : 'bg-white/80 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/60'}`}>
                <button type="button" onClick={() => toggleQuest(q.questKey)} className="flex items-center gap-2.5 flex-1 text-left min-w-0">
                  {q.done ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <Circle className="w-4 h-4 text-slate-400 shrink-0" />}
                  <span className={`text-xs font-semibold truncate ${q.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>{q.text}</span>
                </button>
                <button type="button" onClick={() => removeQuest(q.questKey)} className="p-1 text-slate-400 hover:text-rose-500 transition-colors" title="Remove">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); addQuest(); }} className="flex gap-2">
            <input type="text" value={newTask} onChange={(e) => setNewTask(e.currentTarget.value)} placeholder="Apna koi gentle task add karo..." className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/70 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF5B00]/40" />
            <button type="submit" className="px-3.5 py-2 rounded-xl bg-[#FF5B00] text-white text-xs font-bold inline-flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /><span>Add</span>
            </button>
          </form>
        </div>

        {/* Right: Achievements + Self-Reward */}
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <Award className="w-4 h-4 text-[#FF5B00]" /><span>Achievement Badges</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Array.from(badges, (b) => (
                <div key={b.label} className={`flex items-center gap-2 px-3 py-2 rounded-2xl border text-xs font-bold transition-all ${b.unlocked ? 'bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/40 dark:to-amber-950/40 border-amber-300 dark:border-amber-700 text-slate-900 dark:text-white shadow-sm' : 'bg-slate-100/60 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-700/50 text-slate-400 opacity-65'}`}>
                  <span className="text-base">{b.emoji}</span>
                  <span className="truncate">{b.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`p-3.5 rounded-2xl border transition-all space-y-2 ${allDone ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-transparent shadow-lg' : 'bg-white/80 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/60'}`}>
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1.5">
                {allDone ? <Trophy className="w-4 h-4" /> : <Gift className="w-4 h-4 text-[#FF5B00]" />}
                <span>{allDone ? 'Self-Reward Unlocked! 🎉' : "Today's Self-Reward"}</span>
              </span>
              {!allDone && <span className="text-[11px] text-slate-400">Finish all tasks to unlock</span>}
            </div>
            <input
              type="text"
              value={selfReward}
              onChange={(e) => updateReward(e.currentTarget.value)}
              className={`w-full px-3 py-1.5 rounded-xl text-xs font-semibold focus:outline-none ${allDone ? 'bg-white/20 text-white placeholder-white/70' : 'bg-slate-100 dark:bg-slate-900/70 text-slate-800 dark:text-slate-100'}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
