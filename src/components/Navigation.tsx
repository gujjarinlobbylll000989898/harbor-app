import type { AppTab, StudentAccount, ThemeMode } from '../types';
import {
  BookOpen, Compass, Headphones, HeartHandshake, LogOut,
  MessageCircle, Moon, Pin, Smile, Sun, Timer, Wind,
} from 'lucide-react';

interface DesktopSidebarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  account: StudentAccount;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSignOut: () => void;
}

interface MobileHeaderProps {
  account: StudentAccount;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMentor: () => void;
  onSignOut: () => void;
  activeTab: AppTab;
}

interface MobilePillDockProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { tabKey: AppTab; label: string; icon: typeof MessageCircle }[] = [
  { tabKey: 'chat', label: 'Chat', icon: MessageCircle },
  { tabKey: 'notice', label: 'Notice Board', icon: Pin },
  { tabKey: 'breathe', label: 'Breathe', icon: Wind },
  { tabKey: 'mood', label: 'Mood', icon: Smile },
  { tabKey: 'focus', label: 'Focus', icon: Timer },
  { tabKey: 'journal', label: 'Journal', icon: BookOpen },
  { tabKey: 'sounds', label: 'Sounds', icon: Headphones },
  { tabKey: 'resources', label: 'Resources', icon: Compass },
];

export function DesktopSidebar({ activeTab, onSelectTab, account, theme, onToggleTheme, onSignOut }: DesktopSidebarProps) {
  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-[#0B1120]/90 backdrop-blur-xl px-4 py-6 justify-between">
      <div className="space-y-6">
        <div className="px-2">
          <div className="font-display">Harbor</div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Signed in as <span className="font-semibold text-[#FF5B00]">{account.anonymousId}</span>
          </p>
        </div>

        <div className="border-t border-slate-200/70 dark:border-slate-800/80 pt-4 space-y-1">
          {Array.from(NAV_ITEMS, (item) => {
            const IconComp = item.icon;
            const active = activeTab === item.tabKey;
            return (
              <button
                key={item.tabKey}
                type="button"
                onClick={() => onSelectTab(item.tabKey)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#FF5B00] to-[#FF7A2F] text-white shadow-md shadow-orange-500/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                }`}
              >
                <IconComp className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="border-t border-slate-200/70 dark:border-slate-800/80 pt-4">
          <button
            type="button"
            onClick={() => onSelectTab('mentor')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
              activeTab === 'mentor'
                ? 'bg-gradient-to-r from-[#FF5B00] to-[#FF7A2F] text-white shadow-md'
                : 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30'
            }`}
          >
            <HeartHandshake className="w-4 h-4 shrink-0" />
            <span>Mentor Handoff</span>
          </button>
        </div>
      </div>

      <div className="border-t border-slate-200/70 dark:border-slate-800/80 pt-4 space-y-1">
        <button type="button" onClick={onToggleTheme} className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70">
          <span className="inline-flex items-center gap-3">
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-500" />}
            <span>{theme === 'dark' ? 'Warm Paper' : 'Midnight Aurora'}</span>
          </span>
          <span className="text-xs text-slate-400">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
        <button type="button" onClick={onSignOut} className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600">
          <LogOut className="w-4 h-4" /><span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

export function MobileHeader({ account, theme, onToggleTheme, onOpenMentor, onSignOut }: MobileHeaderProps) {
  return (
    <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/85 dark:bg-[#0B1120]/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80">
      <div>
        <span className="font-display text-2xl font-extrabold bg-gradient-to-r from-[#FF5B00] to-[#7C3AED] bg-clip-text text-transparent">Harbor</span>
        <span className="ml-2 text-[11px] font-semibold text-slate-500">{account.anonymousId}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={onOpenMentor} className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400" title="Mentor Handoff"><HeartHandshake className="w-4 h-4" /></button>
        <button type="button" onClick={onToggleTheme} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300" title="Toggle Theme">{theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
        <button type="button" onClick={onSignOut} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300" title="Sign Out"><LogOut className="w-4 h-4" /></button>
      </div>
    </header>
  );
}

export function MobilePillDock({ activeTab, onSelectTab }: MobilePillDockProps) {
  return (
    <nav className="lg:hidden fixed bottom-3 left-3 right-3 z-30 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl px-2 py-1.5 flex items-center gap-1 overflow-x-auto">
      {Array.from(NAV_ITEMS, (item) => {
        const IconComp = item.icon;
        const active = activeTab === item.tabKey;
        return (
          <button key={item.tabKey} type="button" onClick={() => onSelectTab(item.tabKey)} className={`flex-1 min-w-[60px] flex flex-col items-center gap-0.5 py-1.5 px-2 rounded-xl text-[10px] font-bold transition-all ${active ? 'bg-[#FF5B00] text-white' : 'text-slate-500 dark:text-slate-400'}`}>
            <IconComp className="w-4 h-4" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
