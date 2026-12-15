import React, { useState } from 'react';
import {
  Search,
  MessageCircleHeart,
  Wind,
  SmilePlus,
  Timer,
  BookHeart,
  Headphones,
  Sparkles,
  ShieldCheck,
  Compass,
  HeartHandshake,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';
import type { AppTab, ThemeMode } from '../types';

interface LandingViewProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenAuth: (mode: 'signup' | 'signin', targetTab?: AppTab) => void;
}

const SUB_NAV_LINKS: { label: string; tab: AppTab }[] = [
  { label: 'Popular support', tab: 'chat' },
  { label: 'Calm tools', tab: 'breathe' },
  { label: 'Study focus', tab: 'focus' },
  { label: 'Explore Harbor', tab: 'resources' },
];

const CATEGORY_CARDS: {
  title: string;
  tab: AppTab;
  icon: React.FC<{ className?: string }>;
  iconBg: string;
  iconColor: string;
}[] = [
  {
    title: 'AI Companion',
    tab: 'chat',
    icon: MessageCircleHeart,
    iconBg: 'bg-[#FFF0E8]',
    iconColor: 'text-[#FF5B00]',
  },
  {
    title: 'Mood Check-In',
    tab: 'mood',
    icon: SmilePlus,
    iconBg: 'bg-[#F3E8FF]',
    iconColor: 'text-[#7C3AED]',
  },
  {
    title: 'Guided Breathing',
    tab: 'breathe',
    icon: Wind,
    iconBg: 'bg-[#FEF3C7]',
    iconColor: 'text-[#D97706]',
  },
  {
    title: 'Focus Timer',
    tab: 'focus',
    icon: Timer,
    iconBg: 'bg-[#DBEAFE]',
    iconColor: 'text-[#2563EB]',
  },
  {
    title: 'Ambient & Music',
    tab: 'sounds',
    icon: Headphones,
    iconBg: 'bg-[#D1FAE5]',
    iconColor: 'text-[#059669]',
  },
  {
    title: 'Private Journal',
    tab: 'journal',
    icon: BookHeart,
    iconBg: 'bg-[#FFE4E6]',
    iconColor: 'text-[#E11D48]',
  },
];

const EXPLORE_CARDS: {
  title: string;
  subtitle: string;
  tag: string;
  tab: AppTab;
  gradient: string;
}[] = [
  {
    title: 'Exam Stress Reset',
    subtitle: '2-minute breathing + focus sprint',
    tag: 'Most Popular',
    tab: 'breathe',
    gradient: 'from-[#FF5B00] via-[#FF7A2F] to-[#F59E0B]',
  },
  {
    title: 'Late-Night Venting',
    subtitle: 'Talk freely in English or Hinglish',
    tag: '100% Anonymous',
    tab: 'chat',
    gradient: 'from-[#7C3AED] via-[#9333EA] to-[#EC4899]',
  },
  {
    title: 'Lofi & Rain Sanctuary',
    subtitle: 'Full-length focus tracks, zero ads',
    tag: 'Audio Only',
    tab: 'sounds',
    gradient: 'from-[#0284C7] via-[#0EA5E9] to-[#10B981]',
  },
  {
    title: 'Trusted Helplines',
    subtitle: '24/7 Tele MANAS & Mentor Handoff',
    tag: 'Safe Space',
    tab: 'resources',
    gradient: 'from-[#059669] via-[#10B981] to-[#14B8A6]',
  },
];

export const LandingView: React.FC<LandingViewProps> = ({
  theme,
  onToggleTheme,
  onOpenAuth,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.toLowerCase();
    if (q.includes('mood')) return onOpenAuth('signup', 'mood');
    if (q.includes('music') || q.includes('sound') || q.includes('lofi'))
      return onOpenAuth('signup', 'sounds');
    if (q.includes('breath') || q.includes('calm'))
      return onOpenAuth('signup', 'breathe');
    if (q.includes('focus') || q.includes('timer') || q.includes('study'))
      return onOpenAuth('signup', 'focus');
    if (q.includes('journal') || q.includes('write'))
      return onOpenAuth('signup', 'journal');
    onOpenAuth('signup', 'chat');
  };

  return (
    <div className="min-h-screen harbor-canvas text-[#182226] dark:text-[#ECF2F7]">
      {/* Klook-style Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#FF5B00] via-[#F59E0B] to-[#7C3AED] flex items-center justify-center text-white shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-[#FF5B00]">
                harbor
              </span>
            </div>

            <form
              onSubmit={handleSearch}
              className="hidden sm:flex items-center flex-1 max-w-md bg-slate-100 dark:bg-slate-800/80 rounded-full px-4 py-2 border border-transparent focus-within:border-[#FF5B00] transition-colors"
            >
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search mood, lofi music, breathing, focus..."
                className="bg-transparent text-sm w-full focus:outline-none text-slate-800 dark:text-slate-100 placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="text-slate-600 dark:text-slate-300 hover:text-[#FF5B00] cursor-pointer"
                aria-label="Search features"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0 text-sm font-medium">
            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'resources')}
              className="hidden md:inline-block text-slate-700 dark:text-slate-200 hover:text-[#FF5B00] cursor-pointer"
            >
              Help 14416
            </button>

            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'chat')}
              className="px-3.5 py-2 rounded-full text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Sign up
            </button>

            <button
              type="button"
              onClick={() => onOpenAuth('signin', 'chat')}
              className="px-5 py-2 rounded-full bg-[#FF5B00] hover:bg-[#E65100] text-white font-semibold shadow-sm transition-colors cursor-pointer"
            >
              Log in
            </button>
          </div>
        </div>

        {/* Sub-nav bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-11 flex items-center gap-6 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-white/5 overflow-x-auto">
          {Array.from(SUB_NAV_LINKS, (link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => onOpenAuth('signup', link.tab)}
              className="whitespace-nowrap hover:text-[#FF5B00] transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        {/* 6 Klook-style Colorful Icon Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from(CATEGORY_CARDS, (card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={() => onOpenAuth('signup', card.tab)}
                className="bg-white dark:bg-slate-900/90 rounded-2xl p-4 border border-slate-200/90 dark:border-white/10 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col items-center justify-center gap-2.5 cursor-pointer"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${card.iconBg} flex items-center justify-center`}
                >
                  <Icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 text-center">
                  {card.title}
                </span>
              </button>
            );
          })}
        </section>

        {/* Offers / Highlights for you (3 Vibrant Banners like Klook) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Support for you
            </h2>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#FFF0E8] text-[#FF5B00]">
              Grades IX–XII · Free & Anonymous
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Banner 1: Coral Orange */}
            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'chat')}
              className="text-left rounded-2xl p-6 bg-gradient-to-br from-[#FF5B00] via-[#FF7324] to-[#FB923C] text-white shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between min-h-[175px]"
            >
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full mb-3">
                  Harbor Companion
                </span>
                <h3 className="text-xl font-extrabold leading-snug">
                  Feeling overwhelmed? Talk freely under an anonymous handle
                </h3>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold bg-white text-[#FF5B00] px-3.5 py-1.5 rounded-full w-fit">
                Start Chatting <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>

            {/* Banner 2: Sunset Violet-Blue */}
            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'mood')}
              className="text-left rounded-2xl p-6 bg-gradient-to-br from-[#1E3A8A] via-[#6D28D9] to-[#F97316] text-white shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between min-h-[175px]"
            >
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full mb-3">
                  Daily Streak & Insights
                </span>
                <h3 className="text-xl font-extrabold leading-snug">
                  Track your mood with gentle 7-day patterns & emojis
                </h3>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold bg-white/95 text-[#6D28D9] px-3.5 py-1.5 rounded-full w-fit">
                Check In Today <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>

            {/* Banner 3: Soft Lavender + Orange/Teal Pop (Exact Klook 3rd Card Vibe) */}
            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'sounds')}
              className="text-left rounded-2xl p-6 bg-gradient-to-br from-[#EDE9FE] via-[#E0E7FF] to-[#DDD6FE] text-slate-900 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between min-h-[175px]"
            >
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#FF5B00] text-white px-2.5 py-1 rounded-full mb-3">
                  <ShieldCheck className="w-3.5 h-3.5" /> Harbor Exclusive
                </span>
                <h3 className="text-xl font-extrabold leading-snug">
                  Full-length lofi, rain & ocean focus sanctuary
                </h3>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold bg-[#FFF0E8] text-[#FF5B00] px-3.5 py-1.5 rounded-full w-fit">
                Listen Now <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          </div>
        </section>

        {/* Where to next? Section */}
        <section className="space-y-4 pb-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Where to start?
            </h2>
            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'resources')}
              className="text-sm font-semibold text-slate-700 dark:text-slate-300 underline hover:text-[#FF5B00] cursor-pointer"
            >
              See all tools
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from(EXPLORE_CARDS, (item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => onOpenAuth('signup', item.tab)}
                className={`text-left rounded-2xl p-5 bg-gradient-to-br ${item.gradient} text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer min-h-[160px] flex flex-col justify-between`}
              >
                <span className="text-[11px] font-bold bg-black/20 backdrop-blur-sm px-2.5 py-1 rounded-full w-fit">
                  {item.tag}
                </span>
                <div>
                  <div className="text-lg font-bold">{item.title}</div>
                  <div className="text-xs text-white/90 mt-1">{item.subtitle}</div>
                </div>
              </button>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#FF5B00]" /> Real name stays hidden in chat
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#7C3AED]" /> English & Hinglish AI support
            </span>
            <span className="inline-flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4 text-[#059669]" /> 24/7 Tele MANAS (14416) & Emergency (112)
            </span>
          </div>
        </section>
      </main>
    </div>
  );
};
