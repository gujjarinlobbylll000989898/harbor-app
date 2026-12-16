import { useEffect, useState } from 'react';
import type { AppTab, LanguageMode, StudentAccount, ThemeMode } from './types';
import {
  loadAccounts,
  loadLanguage,
  loadSessionEmail,
  loadTheme,
  saveLanguage,
  saveSessionEmail,
  saveTheme,
} from './utils/storage';
import { AuthScreen } from './components/AuthScreen';
import { DesktopSidebar, MobileHeader, MobilePillDock } from './components/Navigation';
import { HomeView } from './components/HomeView';
import { ChatView } from './components/ChatView';
import { BreatheView } from './components/BreatheView';
import { MoodView } from './components/MoodView';
import { FocusView } from './components/FocusView';
import { JournalView } from './components/JournalView';
import { SoundsView } from './components/SoundsView';
import { ResourcesView } from './components/ResourcesView';
import { MentorHandoffView } from './components/MentorHandoffView';
import { ArrowLeft, Headphones, Pause, Play, SkipForward } from 'lucide-react';

interface MiniPlayerState {
  title: string;
  artist: string;
  isPlaying: boolean;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [language, setLanguage] = useState<LanguageMode>(() => loadLanguage());
  const [activeTab, setActiveTab] = useState<AppTab>('chat');
  const [showHome, setShowHome] = useState<boolean>(true);
  const [miniPlayer, setMiniPlayer] = useState<MiniPlayerState | null>(null);

  const [account, setAccount] = useState<StudentAccount | null>(() => {
    const email = loadSessionEmail();
    if (!email) return null;
    const accounts = loadAccounts();
    return accounts.find((a) => a.email.toLowerCase() === email.toLowerCase()) ?? null;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onAudioState = (event: Event) => {
      const custom = event as CustomEvent<MiniPlayerState | null>;
      setMiniPlayer(custom.detail);
    };
    window.addEventListener('harbor-audio-state', onAudioState);
    return () => window.removeEventListener('harbor-audio-state', onAudioState);
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleChangeLanguage = (nextLang: LanguageMode) => {
    setLanguage(nextLang);
    saveLanguage(nextLang);
  };

  const handleSignOut = () => {
    saveSessionEmail(null);
    setAccount(null);
    setActiveTab('chat');
    setShowHome(true);
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    setShowHome(false);
  };

  const sendAudioCommand = (command: 'toggle' | 'next') => {
    window.dispatchEvent(new CustomEvent('harbor-audio-command', { detail: command }));
  };

  if (!account) {
    return (
      <AuthScreen
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onAuthenticated={(signedInAccount) => {
          setAccount(signedInAccount);
          setActiveTab('chat');
          setShowHome(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen harbor-canvas text-[#182226] dark:text-[#ECF2F7] flex flex-col lg:flex-row">
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        account={account}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileHeader
          account={account}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenMentor={() => handleSelectTab('mentor')}
          onSignOut={handleSignOut}
          activeTab={activeTab}
        />

        <main className="flex-1 px-4 sm:px-8 lg:px-10 pt-6 pb-24 lg:py-7">
          {!showHome && (
            <div className="mb-4">
              <button
                type="button"
                onClick={() => setShowHome(true)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/85 dark:bg-slate-800/85 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#FF5B00] hover:text-[#FF5B00] transition-colors shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Services</span>
              </button>
            </div>
          )}

          {showHome && <HomeView account={account} onSelectTab={handleSelectTab} />}

          {!showHome && activeTab === 'chat' && (
            <ChatView
              account={account}
              language={language}
              onChangeLanguage={handleChangeLanguage}
              onOpenMentor={() => handleSelectTab('mentor')}
            />
          )}
          {!showHome && activeTab === 'breathe' && <BreatheView account={account} />}
          {!showHome && activeTab === 'mood' && <MoodView account={account} />}
          {!showHome && activeTab === 'focus' && <FocusView account={account} />}
          {!showHome && activeTab === 'journal' && <JournalView account={account} />}

          {/* Keep SoundsView mounted for uninterrupted background playback */}
          <div className={!showHome && activeTab === 'sounds' ? 'block' : 'h-0 overflow-hidden opacity-0 pointer-events-none'}>
            <SoundsView account={account} />
          </div>

          {!showHome && activeTab === 'resources' && (
            <ResourcesView onOpenMentor={() => handleSelectTab('mentor')} />
          )}
          {!showHome && activeTab === 'mentor' && <MentorHandoffView account={account} />}
        </main>

        {/* Floating Mini Now-Playing Pill when outside Sounds tab */}
        {miniPlayer && (showHome || activeTab !== 'sounds') && (
          <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-8 z-40 max-w-xs w-full sm:w-auto">
            <div className="rounded-2xl px-3.5 py-2.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/80 shadow-xl flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleSelectTab('sounds')}
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF5B00] to-[#7C3AED] flex items-center justify-center text-white shrink-0"
                title="Open Sounds"
              >
                <Headphones className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleSelectTab('sounds')}
                className="flex-1 min-w-0 text-left"
              >
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {miniPlayer.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {miniPlayer.artist}
                </p>
              </button>
              <button
                type="button"
                onClick={() => sendAudioCommand('toggle')}
                className="w-8 h-8 rounded-xl bg-[#FF5B00] text-white flex items-center justify-center hover:bg-[#e55200] transition-colors shrink-0"
                title={miniPlayer.isPlaying ? 'Pause' : 'Play'}
              >
                {miniPlayer.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => sendAudioCommand('next')}
                className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
                title="Next Track"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <MobilePillDock activeTab={activeTab} onSelectTab={handleSelectTab} />
      </div>
    </div>
  );
}
