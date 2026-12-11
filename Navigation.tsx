import React from 'react';
import {
  BookOpen,
  Compass,
  Headphones,
  HeartHandshake,
  LogOut,
  MessageCircle,
  Moon,
  Smile,
  Sun,
  Timer,
  Wind,
} from 'lucide-react';
import type { AppTab, StudentAccount, ThemeMode } from '../types';

export interface NavItem {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { id: 'chat', label: 'Chat', icon: MessageCircle },
  { id: 'breathe', label: 'Breathe', icon: Wind },
  { id: 'mood', label: 'Mood', icon: Smile },
  { id: 'focus', label: 'Focus', icon: Timer },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'sounds', label: 'Sounds', icon: Headphones },
  { id: 'resources', label: 'Resources', icon: Compass },
];

interface NavigationProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  account: StudentAccount;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSignOut: () => void;
}

export const DesktopSidebar: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  account,
  theme,
  onToggleTheme,
  onSignOut,
}) => {
  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-black/8 dark:border-white/8 bg-[#F6F2EA]/85 dark:bg-[#0D131F]/80 backdrop-blur-xl px-4 py-6">
      {/* Brand Wordmark */}
      <div className="px-3 pb-6 border-b border-black/8 dark:border-white/8">
        <span className="font-display text-3xl tracking-tight text-[#182226] dark:text-[#ECF2F7] block">
          Harbor
        </span>
        <div className="mt-2 text-xs text-[#526066] dark:text-[#94A3B8] flex items-center gap-1.5">
          <span>Signed in as</span>
          <span className="font-mono font-medium text-[#0F766E] dark:text-[#2DD4BF]">
            {account.anonymousId}
          </span>
        </div>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Wellbeing navigation" className="flex-1 mt-5 space-y-1 overflow-y-auto">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF] shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#182226] dark:hover:text-[#ECF2F7]'
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-black/8 dark:border-white/8">
          <button
            type="button"
            onClick={() => onSelectTab('mentor')}
            aria-current={activeTab === 'mentor' ? 'page' : undefined}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'mentor'
                ? 'bg-[#D97706] text-white dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]'
                : 'text-[#92400E] dark:text-[#FBBF24] hover:bg-[#F59E0B]/10'
            }`}
          >
            <HeartHandshake className="w-[18px] h-[18px] shrink-0" />
            <span>Mentor Handoff</span>
          </button>
        </div>
      </nav>

      {/* Footer Controls */}
      <div className="pt-4 mt-4 border-t border-black/8 dark:border-white/8 space-y-1.5">
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#182226] dark:hover:text-[#ECF2F7] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#F59E0B]" />
            ) : (
              <Moon className="w-4 h-4 text-[#0F766E]" />
            )}
            <span>{theme === 'dark' ? 'Warm Paper' : 'Midnight Aurora'}</span>
          </span>
          <span className="text-[11px] opacity-70">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#64748B] dark:text-[#94A3B8] hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export const MobileHeader: React.FC<{
  account: StudentAccount;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMentor: () => void;
  onSignOut: () => void;
  activeTab: AppTab;
}> = ({ account, theme, onToggleTheme, onOpenMentor, onSignOut, activeTab }) => {
  return (
    <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between gap-4 bg-[#FAF7F2]/90 dark:bg-[#0B0F17]/90 backdrop-blur-md border-b border-black/8 dark:border-white/8">
      <div className="flex items-baseline gap-2.5 min-w-0">
        <span className="font-display text-2xl tracking-tight text-[#182226] dark:text-[#ECF2F7] whitespace-nowrap shrink-0">
          Harbor
        </span>
        <span className="text-xs font-mono text-[#0F766E] dark:text-[#2DD4BF] truncate">
          {account.anonymousId}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenMentor}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'mentor'
              ? 'bg-[#D97706] text-white dark:bg-[#F59E0B] dark:text-[#0B0F17]'
              : 'text-[#92400E] dark:text-[#FBBF24] hover:bg-[#F59E0B]/10'
          }`}
        >
          Mentor
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle color theme"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#475569] dark:text-[#CBD5E1] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-[#F59E0B]" />
          ) : (
            <Moon className="w-4 h-4 text-[#0F766E]" />
          )}
        </button>
        <button
          type="button"
          onClick={onSignOut}
          aria-label="Sign out"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#64748B] hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

export const MobilePillDock: React.FC<{
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Mobile navigation dock"
      className="lg:hidden fixed bottom-3 left-3 right-3 z-40 flex justify-center pointer-events-none"
    >
      <div className="pointer-events-auto max-w-full overflow-x-auto no-scrollbar rounded-full harbor-surface px-2 py-1.5 shadow-xl shadow-black/15 dark:shadow-black/50 flex items-center gap-1">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[40px] px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217]'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#182226] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
