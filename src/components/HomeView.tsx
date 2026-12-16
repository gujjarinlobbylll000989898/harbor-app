import { useState } from 'react';
import type { AppTab, StudentAccount } from '../types';
import { NoticeBoard } from './NoticeBoard';
import {
  ArrowRight, BookOpen, Compass, Flame, Headphones, HeartHandshake,
  MessageCircleHeart, Send, Smile, Sparkles, Timer, Wind,
} from 'lucide-react';

interface HomeViewProps { account: StudentAccount; onSelectTab: (tab: AppTab) => void; }
interface HubCard { tabKey: AppTab; title: string; badge: string; description: string; cta: string; photoUrl: string; gradient: string; badgeClass: string; icon: typeof MessageCircleHeart; }

const QUICK_MOODS = [
  { score: 1, emoji: '😔', label: 'Low', pillClass: 'hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:border-rose-300' },
  { score: 2, emoji: '😕', label: 'Meh', pillClass: 'hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:border-amber-300' },
  { score: 3, emoji: '😌', label: 'Calm', pillClass: 'hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:border-sky-300' },
  { score: 4, emoji: '🙂', label: 'Good', pillClass: 'hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:border-emerald-300' },
  { score: 5, emoji: '🤩', label: 'Great', pillClass: 'hover:bg-violet-50 dark:hover:bg-violet-950/40 hover:border-violet-300' },
];

const CHAT_PROMPTS = ['Exam stress ho raha hai', 'Overthinking ruk nahi rahi', 'Bas kisi se baat karni hai'];

const HUB_CARDS: HubCard[] = [
  { tabKey: 'chat', title: 'Harbor AI Companion', badge: 'English & Hinglish', description: 'Apne mann ki baat freely share karo. Tumhara real name aur contact 100% hidden rehta hai.', cta: 'Start Chatting', photoUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80', gradient: 'from-[#FF5B00] to-[#FF8A3D]', badgeClass: 'bg-orange-50 text-[#FF5B00] dark:bg-orange-950/50 dark:text-orange-300', icon: MessageCircleHeart },
  { tabKey: 'mood', title: 'Mood Check-In', badge: '7-Day Wave', description: 'Roz apna mood 1-tap mein track karo aur 7-day emotional color patterns dekho.', cta: 'Log Mood', photoUrl: 'https://images.unsplash.com/photo-1446031951969-354c9c482c64?auto=format&fit=crop&w=800&q=80', gradient: 'from-[#7C3AED] to-[#A855F7]', badgeClass: 'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300', icon: Smile },
  { tabKey: 'breathe', title: 'Guided Breathing', badge: 'Aurora Orb', description: 'Exam ya overthinking ke time glowing breathing orb ke saath 1 minute mein stress normal karo.', cta: 'Breathe Now', photoUrl: 'https://images.unsplash.com/photo-1549849171-09f62448709e?auto=format&fit=crop&w=800&q=80', gradient: 'from-[#F59E0B] to-[#FBBF24]', badgeClass: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300', icon: Wind },
  { tabKey: 'sounds', title: 'Audio Music & Calm Sounds', badge: 'Full Songs • No Ads', description: 'Rain, ocean waves aur full-length Hindi, Punjabi, English & Lofi audio bina video distraction ke.', cta: 'Listen Now', photoUrl: 'https://images.unsplash.com/photo-1508247967583-7d982ea01526?auto=format&fit=crop&w=800&q=80', gradient: 'from-[#059669] to-[#34D399]', badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300', icon: Headphones },
  { tabKey: 'focus', title: 'Study Focus Timer', badge: '3D Ice Melt', description: 'Chhote focused study sprints lagao aur 3D ice cube melt hote hue dekh kar padhai karo.', cta: 'Start Timer', photoUrl: 'https://images.unsplash.com/photo-1504276288612-c18c8df55e05?auto=format&fit=crop&w=800&q=80', gradient: 'from-[#2563EB] to-[#60A5FA]', badgeClass: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300', icon: Timer },
  { tabKey: 'journal', title: 'Private Journal', badge: 'Device-Only Safe', description: 'Jo kisi se nahi keh sakte woh yahan likho—sirf tumhare device par save hota hai.', cta: 'Open Journal', photoUrl: 'https://images.unsplash.com/photo-1717398804885-a6c22b3e5c2f?auto=format&fit=crop&w=800&q=80', gradient: 'from-[#E11D48] to-[#FB7185]', badgeClass: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300', icon: BookOpen },
  { tabKey: 'resources', title: '24/7 Verified Helplines', badge: 'Tele MANAS • 1098 • 181', description: 'Govt. of India ki free, confidential mental health, child & women helplines aur grounding.', cta: 'View Helplines', photoUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80', gradient: 'from-[#0D9488] to-[#2DD4BF]', badgeClass: 'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300', icon: Compass },
  { tabKey: 'mentor', title: 'Mentor Handoff', badge: 'Human Support', description: 'Jab AI se aage kisi counsellor ya trusted mentor se baat karni ho, yahan se connect karo.', cta: 'Connect Mentor', photoUrl: 'https://images.unsplash.com/photo-1468218457742-ee484fe2fe4c?auto=format&fit=crop&w=800&q=80', gradient: 'from-[#4F46E5] to-[#818CF8]', badgeClass: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300', icon: HeartHandshake },
];

export function HomeView({ account, onSelectTab }: HomeViewProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [moodCount, setMoodCount] = useState<number>(() => {
    try { const r = localStorage.getItem(`harbor_mood_entries_v1_${account['id']}`); return r ? JSON.parse(r).length : 0; } catch { return 0; }
  });
  const breatheCount = (() => {
    try { return Number(localStorage.getItem(`harbor_breathe_cycles_${account['id']}`)) || 0; } catch { return 0; }
  })();
  const focusCount = (() => {
    try { return Number(localStorage.getItem(`harbor_focus_count_${account['id']}`)) || 0; } catch { return 0; }
  })();

  const handleQuickMood = (score: number, label: string) => {
    setSelectedMood(label);
    try {
      const storageKey = `harbor_mood_entries_v1_${account['id']}`;
      const raw = localStorage.getItem(storageKey);
      const existing = raw ? JSON.parse(raw) : [];
      const now = new Date();
      const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const newEntry = { entryKey: `mood_${Date['now']()}`, dateKey, score, label, note: 'Quick check-in from Home Hub', context: 'Daily Pulse', timestamp: now.toISOString() };
      const updated = [newEntry, ...existing].slice(0, 60);
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setMoodCount(updated.length);
    } catch { /* ignore */ }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="harbor-surface rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-r from-orange-50/70 via-white to-violet-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100/80 dark:bg-orange-950/60 text-[#FF5B00] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /><span>Daily Pulse • Safe & Anonymous Space</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white pt-1">
              Hey {account.anonymousId}, aaj kaisa feel ho raha hai?
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              1-tap mood check-in karo ya neeche se AI se baat karo.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {Array.from(QUICK_MOODS, (m) => {
                const isSelected = selectedMood === m.label;
                return (
                  <button key={m.label} type="button" onClick={() => handleQuickMood(m.score, m.label)} className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-semibold transition-all duration-200 ${isSelected ? 'bg-[#FF5B00] text-white border-[#FF5B00] shadow-md scale-105' : `bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 ${m.pillClass}`}`}>
                    <span className="text-base leading-none">{m.emoji}</span><span>{m.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 text-xs font-bold self-start sm:self-auto">
              <Flame className="w-4 h-4 text-[#FF5B00]" />
              <span>{selectedMood ? `Logged: ${selectedMood}` : 'Check-in Ready'}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300">Mood Logs: {moodCount}</span>
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300">Breathing Cycles: {breatheCount}</span>
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300">Focus Sprints: {focusCount}</span>
        </div>
      </div>

      <div className="harbor-surface rounded-3xl p-5 border border-orange-200/70 dark:border-orange-900/40 bg-gradient-to-r from-[#FF5B00]/10 via-white to-amber-50/60 dark:from-orange-950/30 dark:via-slate-900 dark:to-slate-900 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#FF5B00] text-white flex items-center justify-center shadow-md shrink-0">
            <MessageCircleHeart className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Talk to Harbor AI Companion</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">24/7 confidential English & Hinglish support — bina kisi judgement ke baat karo.</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(CHAT_PROMPTS, (promptText) => (
                <button key={promptText} type="button" onClick={() => onSelectTab('chat')} className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#FF5B00] hover:text-[#FF5B00] transition-colors">
                  "{promptText}"
                </button>
              ))}
            </div>
          </div>
        </div>
        <button type="button" onClick={() => onSelectTab('chat')} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#FF5B00] hover:bg-[#e55200] text-white font-bold text-sm shadow-lg shadow-orange-500/25 transition-all shrink-0">
          <Send className="w-4 h-4" /><span>Chat to AI Now</span>
        </button>
      </div>

      <NoticeBoard account={account} moodCount={moodCount} breatheCount={breatheCount} focusCount={focusCount} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from(HUB_CARDS, (card, idx) => {
          const IconComponent = card.icon;
          return (
            <button key={card.tabKey} type="button" onClick={() => onSelectTab(card.tabKey)} style={{ animationDelay: `${idx * 45}ms` }} className="group harbor-surface text-left rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow-2xl hover:border-[#FF5B00]/40 hover:-translate-y-1.5 transition-all duration-300 flex flex-col">
              <div className={`relative h-36 w-full bg-gradient-to-br ${card.gradient} overflow-hidden`}>
                <img src={card.photoUrl} alt={card.title} loading="lazy" className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-2xl bg-white/25 backdrop-blur-md border border-white/40 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <IconComponent className="w-6 h-6" />
                  </div>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${card.badgeClass}`}>{card.badge}</span>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#FF5B00] transition-colors">{card.title}</h2>
                  <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{card.description}</p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5B00] pt-1">
                  <span>{card.cta}</span><ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
