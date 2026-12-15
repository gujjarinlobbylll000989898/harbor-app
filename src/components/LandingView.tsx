import React, { useState } from 'react';
import {
  Anchor,
  ArrowRight,
  BookOpen,
  Clock,
  Headphones,
  HeartHandshake,
  LayoutGrid,
  MessageSquare,
  Moon,
  PhoneCall,
  Search,
  ShieldCheck,
  Smile,
  Sun,
  Wind,
} from 'lucide-react';
import type { AppTab, LanguageMode, ThemeMode } from '../types';

interface LandingViewProps {
  theme: ThemeMode;
  language: LanguageMode;
  onToggleTheme: () => void;
  onChangeLanguage: (lang: LanguageMode) => void;
  onEnterApp: (targetTab?: AppTab) => void;
}

const QUICK_LINKS: { label: string; tab: AppTab }[] = [
  { label: 'AI Companion', tab: 'chat' },
  { label: 'Daily Calm', tab: 'breathe' },
  { label: 'Focus & Music', tab: 'sounds' },
  { label: '24×7 Helplines', tab: 'resources' },
];

const FEATURE_TILES: {
  tab: AppTab;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
}[] = [
  {
    tab: 'chat',
    title: 'AI Companion',
    icon: MessageSquare,
    iconBg: 'bg-gradient-to-br from-orange-400 to-rose-500 text-white',
  },
  {
    tab: 'breathe',
    title: '4-4-6 Breathe',
    icon: Wind,
    iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white',
  },
  {
    tab: 'mood',
    title: 'Mood Tracker',
    icon: Smile,
    iconBg: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white',
  },
  {
    tab: 'focus',
    title: 'Focus Timer',
    icon: Clock,
    iconBg: 'bg-gradient-to-br from-sky-400 to-blue-600 text-white',
  },
  {
    tab: 'sounds',
    title: 'Calm Sounds',
    icon: Headphones,
    iconBg: 'bg-gradient-to-br from-emerald-400 to-teal-600 text-white',
  },
  {
    tab: 'journal',
    title: 'All Tools',
    icon: LayoutGrid,
    iconBg: 'bg-gradient-to-br from-pink-500 to-orange-500 text-white',
  },
];

export const LandingView: React.FC<LandingViewProps> = ({
  theme,
  language,
  onToggleTheme,
  onChangeLanguage,
  onEnterApp,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.toLowerCase();
    if (q.includes('mood')) return onEnterApp('mood');
    if (q.includes('breathe')) return onEnterApp('breathe');
    if (q.includes('focus')) return onEnterApp('focus');
    if (q.includes('sound') || q.includes('music') || q.includes('lofi')) return onEnterApp('sounds');
    if (q.includes('journal')) return onEnterApp('journal');
    if (q.includes('help') || q.includes('mentor')) return onEnterApp('mentor');
    onEnterApp('chat');
  };

  return (
    <div className="min-h-screen harbor-canvas text-[#182226] dark:text-[#ECF2F7] flex flex-col">
      {/* Top Navbar (Klook-style) */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#0B0F17]/90 backdrop-blur-md border-b border-black/8 dark:border-white/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF5B00] to-[#F59E0B] text-white flex items-center justify-center shadow-sm">
                <Anchor className="w-5 h-5" />
              </div>
              <span className="font-display text-2xl font-bold tracking-tight text-[#FF5B00]">
                Harbor
              </span>
            </div>

            <form onSubmit={handleSearchSubmit} className="hidden md:block flex-1 max-w-sm">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search tools or mood support..."
                  className="w-full pl-10 pr-4 py-2 rounded-full text-xs bg-[#F4F5F7] dark:bg-white/10 border border-transparent focus:border-[#FF5B00] focus:outline-none"
                />
              </div>
            </form>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 text-xs">
            <div className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full harbor-surface-subtle">
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-2 py-0.5 rounded-full font-semibold cursor-pointer ${
                  language === 'en' ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]' : ''
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('hinglish')}
                className={`px-2 py-0.5 rounded-full font-semibold cursor-pointer ${
                  language === 'hinglish' ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]' : ''
                }`}
              >
                Hinglish
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-full harbor-surface-subtle hover:opacity-80 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('chat')}
              className="hidden sm:inline-flex px-3 py-2 font-semibold hover:text-[#FF5B00] transition-colors cursor-pointer"
            >
              Sign up
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('chat')}
              className="px-4 py-2 rounded-full font-semibold bg-[#FF5B00] hover:bg-[#E04E00] text-white transition-colors cursor-pointer whitespace-nowrap shadow-sm"
            >
              Log in
            </button>
          </div>
        </div>

        {/* Sub-nav Strip (Klook "Popular regions / destinations" row) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-2.5 border-t border-black/5 dark:border-white/5 flex items-center gap-6 overflow-x-auto no-scrollbar text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
          {QUICK_LINKS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onEnterApp(item.tab)}
              className="hover:text-[#FF5B00] transition-colors whitespace-nowrap cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-7 space-y-10">
        {/* 6-Card Icon Category Strip (Klook style) */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {FEATURE_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.title}
                type="button"
                onClick={() => onEnterApp(tile.tab)}
                className="harbor-surface rounded-2xl py-5 px-3 flex flex-col items-center justify-center gap-3 hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${tile.iconBg}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold text-[#182226] dark:text-[#ECF2F7]">
                  {tile.title}
                </span>
              </button>
            );
          })}
        </section>

        {/* "What Harbor Provides" — 3 Vibrant Banner Cards (Klook "Offers for you" style) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Built for your peace of mind
            </h2>
            <button
              type="button"
              onClick={() => onEnterApp('chat')}
              className="text-xs font-semibold text-[#FF5B00] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              Enter Harbor <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Banner 1: Warm Coral-Orange */}
            <div className="rounded-2xl p-6 bg-gradient-to-br from-[#FF6B2B] via-[#F97316] to-[#F59E0B] text-white flex flex-col justify-between min-h-[195px] shadow-md">
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-semibold">
                  Anonymous AI Chat
                </span>
                <h3 className="font-display text-2xl font-bold leading-snug">
                  English &amp; Hinglish Companion
                </h3>
                <p className="text-xs text-white/90 leading-relaxed">
                  Chat under a random handle like <strong>Mist_5787</strong> with voice read-aloud and zero judgment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterApp('chat')}
                className="self-start mt-4 px-4 py-1.5 rounded-full bg-white text-[#EA580C] text-xs font-bold hover:bg-white/90 transition-colors cursor-pointer"
              >
                Start Chatting
              </button>
            </div>

            {/* Banner 2: Ocean Teal-Blue */}
            <div className="rounded-2xl p-6 bg-gradient-to-br from-[#0F766E] via-[#0D9488] to-[#0284C7] text-white flex flex-col justify-between min-h-[195px] shadow-md">
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-semibold">
                  2-Layer Crisis Safety
                </span>
                <h3 className="font-display text-2xl font-bold leading-snug">
                  Zero False Alarms, Real Help
                </h3>
                <p className="text-xs text-white/90 leading-relaxed">
                  Understands casual exam venting, while keeping <strong>Tele MANAS (14416), KIRAN &amp; 112</strong> one tap away.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterApp('resources')}
                className="self-start mt-4 px-4 py-1.5 rounded-full bg-white text-[#0F766E] text-xs font-bold hover:bg-white/90 transition-colors cursor-pointer"
              >
                Safety Tools
              </button>
            </div>

            {/* Banner 3: Soft Lavender-Indigo */}
            <div className="rounded-2xl p-6 bg-gradient-to-br from-[#EDE9FE] via-[#E0E7FF] to-[#FCE7F3] text-[#1E1B4B] flex flex-col justify-between min-h-[195px] shadow-sm border border-purple-200/70">
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FF5B00] text-white text-[11px] font-bold">
                  Harbor Exclusive
                </span>
                <h3 className="font-display text-2xl font-bold leading-snug">
                  100% On-Device Privacy
                </h3>
                <p className="text-xs text-[#312E81] leading-relaxed">
                  Private Journal, Mood Streaks &amp; Full-Length Lofi Music stay strictly on your device.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterApp('sounds')}
                className="self-start mt-4 px-4 py-1.5 rounded-full bg-[#4F46E5] text-white text-xs font-bold hover:bg-[#4338CA] transition-colors cursor-pointer"
              >
                Explore Toolkit
              </button>
            </div>
          </div>
        </section>

        {/* "Where to next?" — Explore Harbor Grid (Klook bottom section) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Where to next?
            </h2>
            <button
              type="button"
              onClick={() => onEnterApp('chat')}
              className="text-xs font-semibold text-[#526066] dark:text-[#94A3B8] hover:text-[#FF5B00] underline cursor-pointer"
            >
              See all tools
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => onEnterApp('journal')}
              className="harbor-surface rounded-2xl p-5 text-left hover:shadow-md transition-all cursor-pointer space-y-2"
            >
              <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <div className="text-sm font-bold">Private Journal</div>
              <p className="text-xs text-[#526066] dark:text-[#94A3B8]">
                Write late-night thoughts stored only in your browser.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('mood')}
              className="harbor-surface rounded-2xl p-5 text-left hover:shadow-md transition-all cursor-pointer space-y-2"
            >
              <Smile className="w-5 h-5 text-amber-500" />
              <div className="text-sm font-bold">7-Day Mood Tracker</div>
              <p className="text-xs text-[#526066] dark:text-[#94A3B8]">
                Spot triggers like Academics, Sleep, or Friends early.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('mentor')}
              className="harbor-surface rounded-2xl p-5 text-left hover:shadow-md transition-all cursor-pointer space-y-2"
            >
              <HeartHandshake className="w-5 h-5 text-rose-500" />
              <div className="text-sm font-bold">Mentor Handoff</div>
              <p className="text-xs text-[#526066] dark:text-[#94A3B8]">
                Reach trusted adults or school counselors safely.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('resources')}
              className="harbor-surface rounded-2xl p-5 text-left hover:shadow-md transition-all cursor-pointer space-y-2"
            >
              <ShieldCheck className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <div className="text-sm font-bold flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5" />
                24×7 Helplines
              </div>
              <p className="text-xs text-[#526066] dark:text-[#94A3B8]">
                Tele MANAS (14416), KIRAN (1800-599-0019) &amp; 112.
              </p>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
