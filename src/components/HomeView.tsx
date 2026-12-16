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
