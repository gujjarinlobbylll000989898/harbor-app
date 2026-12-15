import React, { useState } from 'react';
import {
  Anchor,
  ArrowRight,
  BookOpen,
  Clock,
  Headphones,
  HeartHandshake,
  Lock,
  MessageSquare,
  Moon,
  PhoneCall,
  Search,
  ShieldCheck,
  Smile,
  Sparkles,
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

const FEATURE_TILES: {
  tab: AppTab;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
}[] = [
  {
    tab: 'chat',
    title: 'AI Companion',
    subtitle: 'English & Hinglish',
    icon: MessageSquare,
    colorClass: 'bg-teal-500/12 text-[#0F766E] dark:text-[#2DD4BF]',
  },
  {
    tab: 'breathe',
    title: '4-4-6 Breathe',
    subtitle: 'Calm anxiety fast',
    icon: Wind,
    colorClass: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
  },
  {
    tab: 'mood',
    title: 'Mood Tracker',
    subtitle: '7-day check-ins',
    icon: Smile,
    colorClass: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
  },
  {
    tab: 'focus',
    title: 'Focus Timer',
    subtitle: '25m study sprints',
    icon: Clock,
    colorClass: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
  },
  {
    tab: 'journal',
    title: 'Private Journal',
    subtitle: 'Saved on-device',
    icon: BookOpen,
    colorClass: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
  },
  {
    tab: 'sounds',
    title: 'Calm Sounds',
    subtitle: 'Rain & Lofi music',
    icon: Headphones,
    colorClass: 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
  },
  {
    tab: 'mentor',
    title: 'Mentor & Safety',
    subtitle: '24×7 Helplines',
    icon: HeartHandshake,
    colorClass: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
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

  const filteredTiles = searchTerm.trim()
    ? FEATURE_TILES.filter(
        (t) =>
          t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.subtitle.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : FEATURE_TILES;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filteredTiles.length > 0) {
      onEnterApp(filteredTiles[0].tab);
    } else {
      onEnterApp('chat');
    }
  };

  return (
    <div className="min-h-screen harbor-canvas text-[#182226] dark:text-[#ECF2F7] flex flex-col">
      {/* Top Navbar (Klook-inspired clean header) */}
      <header className="sticky top-0 z-30 border-b border-black/8 dark:border-white/8 bg-[#FAF7F2]/85 dark:bg-[#0B0F17]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand + Quick Tool Search */}
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#061217] flex items-center justify-center shadow-sm">
                <Anchor className="w-5 h-5" />
              </div>
              <span className="font-display text-2xl tracking-tight">Harbor</span>
            </div>

            <form onSubmit={handleSearchSubmit} className="hidden md:block flex-1 max-w-md">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search tools (e.g., AI Chat, Breathe, Lofi, Journal)..."
                  className="w-full pl-10 pr-4 py-2 rounded-full text-xs harbor-input"
                />
              </div>
            </form>
          </div>

          {/* Right Controls: Language, Theme, Sign up, Log in */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:inline-flex p-0.5 rounded-full harbor-surface-subtle text-xs">
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                    : 'text-[#526066] dark:text-[#94A3B8]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('hinglish')}
                className={`px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                  language === 'hinglish'
                    ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                    : 'text-[#526066] dark:text-[#94A3B8]'
                }`}
              >
                Hinglish
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-full harbor-surface-subtle text-[#526066] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('chat')}
              className="hidden sm:inline-flex px-4 py-2 rounded-full text-xs font-semibold text-[#182226] dark:text-[#ECF2F7] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              Sign up
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('chat')}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] transition-colors cursor-pointer whitespace-nowrap"
            >
              Log in
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-10">
        {/* Hero Greeting */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full harbor-surface-subtle text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Anonymous Student Wellbeing Sanctuary · Grades IX–XII</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl leading-tight">
              A quiet, private place to land.
            </h1>
            <p className="text-sm sm:text-base text-[#526066] dark:text-[#94A3B8] leading-relaxed">
              {language === 'hinglish'
                ? 'Exam stress ho ya late-night overthinking—bina kisi judgement ke baat karo, breathe karo, aur apne aap ko recharge karo.'
                : 'Whether it is exam pressure or late-night overthinking—talk freely without judgment, calm your mind, and stay protected with 24×7 safety tools.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onEnterApp('chat')}
            className="self-start md:self-auto px-6 py-3.5 rounded-2xl text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] dark:text-[#061217] inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Enter Harbor Anonymously</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* Feature Icon Strip (Klook-style quick tool cards) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">What Harbor Provides</h2>
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Tap any tool to get started
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {filteredTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.tab}
                  type="button"
                  onClick={() => onEnterApp(tile.tab)}
                  className="harbor-surface rounded-2xl p-4 flex flex-col items-center text-center gap-2.5 hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50 hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center ${tile.colorClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#182226] dark:text-[#ECF2F7]">
                      {tile.title}
                    </div>
                    <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                      {tile.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3 Highlight Promo Cards (Klook "Offers for you" style) */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl">Built for your peace of mind</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1 */}
            <div className="rounded-3xl p-6 bg-gradient-to-br from-[#0F766E] to-[#115E59] text-white flex flex-col justify-between gap-5 shadow-md">
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Bilingual AI Companion
                </span>
                <h3 className="font-display text-2xl">Talk in English or Hinglish</h3>
                <p className="text-xs text-white/85 leading-relaxed">
                  Share freely under an anonymous handle like <strong>Mist_5787</strong>. Get warm, brief replies with optional voice read-aloud.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterApp('chat')}
                className="self-start px-4 py-2 rounded-xl bg-white text-[#0F766E] text-xs font-semibold hover:bg-white/90 transition-colors cursor-pointer"
              >
                Start Chatting →
              </button>
            </div>

            {/* Card 2 */}
            <div className="rounded-3xl p-6 bg-gradient-to-br from-[#1E293B] to-[#0F172A] text-white border border-white/10 flex flex-col justify-between gap-5 shadow-md">
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2DD4BF]/15 text-[#2DD4BF] text-[11px] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Two-Layer Crisis Safety
                </span>
                <h3 className="font-display text-2xl">Zero false alarms, real help</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Understands casual exam venting without panic, while instantly surfacing <strong>Tele MANAS (14416), KIRAN &amp; 112</strong> plus discreet parent alerts in real crisis.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterApp('resources')}
                className="self-start px-4 py-2 rounded-xl bg-[#2DD4BF] text-[#061217] text-xs font-semibold hover:bg-[#5EEAD4] transition-colors cursor-pointer"
              >
                View Helplines →
              </button>
            </div>

            {/* Card 3 */}
            <div className="rounded-3xl p-6 harbor-surface flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/12 text-[#B45309] dark:text-[#FBBF24] text-[11px] font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  100% On-Device Privacy
                </span>
                <h3 className="font-display text-2xl text-[#182226] dark:text-[#ECF2F7]">
                  Your space stays yours
                </h3>
                <p className="text-xs text-[#526066] dark:text-[#94A3B8] leading-relaxed">
                  Private journals, mood streaks, and favorite calm tracks stay strictly on your device—protected with salted SHA-256 hashing and Email OTP.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterApp('sounds')}
                className="self-start px-4 py-2 rounded-xl harbor-surface-subtle text-[#0F766E] dark:text-[#2DD4BF] text-xs font-semibold hover:opacity-85 transition-opacity cursor-pointer"
              >
                Explore Calm Tools →
              </button>
            </div>
          </div>
        </section>

        {/* Bottom Verified Helplines & Trust Strip */}
        <section className="harbor-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold">
                24×7 Verified Indian Helplines Built-In
              </div>
              <div className="text-xs text-[#526066] dark:text-[#94A3B8]">
                Tele MANAS: <strong>14416</strong> · KIRAN: <strong>1800-599-0019</strong> · Emergency: <strong>112</strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onEnterApp('chat')}
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#0F766E]/30 dark:border-[#2DD4BF]/30 text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/8 dark:hover:bg-[#2DD4BF]/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            Create Anonymous Account
          </button>
        </section>
      </main>
    </div>
  );
};
