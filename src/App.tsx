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

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [language, setLanguage] = useState<LanguageMode>(() => loadLanguage());
  const [activeTab, setActiveTab] = useState<AppTab>('chat');
  const [showHome, setShowHome] = useState(true);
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

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleChangeLanguage = (nextLang: LanguageMode) => {
    setLanguage(nextLang);
    saveLanguage(nextLang);
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    setShowHome(false);
  };

  const handleSignOut = () => {
    saveSessionEmail(null);
    setAccount(null);
    setShowHome(true);
    setActiveTab('chat');
  };

  if (!account) {
    return (
      <AuthScreen
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onAuthenticated={(signedInAccount) => {
          setAccount(signedInAccount);
          setShowHome(true);
          setActiveTab('chat');
        }}
      />
    );
  }

  const isSoundsVisible = !showHome && activeTab === 'sounds';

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
            <div className="max-w-5xl mx-auto w-full mb-4">
              <button
                type="button"
                onClick={() => setShowHome(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold harbor-surface text-[#182226] dark:text-[#ECF2F7] hover:text-[#FF5B00] transition-colors cursor-pointer"
              >
                ← All Services
              </button>
            </div>
          )}

          {/* Keep SoundsView mounted in background so music keeps playing across tabs */}
          <div
            className={
              isSoundsVisible
                ? 'block'
                : 'h-0 overflow-hidden opacity-0 pointer-events-none'
            }
          >
            <SoundsView />
          </div>

          {showHome ? (
            <HomeView account={account} onNavigate={handleSelectTab} />
          ) : (
            <>
              {activeTab === 'chat' && (
                <ChatView
                  account={account}
                  language={language}
                  onChangeLanguage={handleChangeLanguage}
                  onOpenMentor={() => handleSelectTab('mentor')}
                />
              )}
              {activeTab === 'breathe' && <BreatheView account={account} />}
              {activeTab === 'mood' && <MoodView account={account} />}
              {activeTab === 'focus' && <FocusView account={account} />}
              {activeTab === 'journal' && <JournalView account={account} />}
              {activeTab === 'resources' && (
                <ResourcesView onOpenMentor={() => handleSelectTab('mentor')} />
              )}
              {activeTab === 'mentor' && <MentorHandoffView account={account} />}
            </>
          )}
        </main>

        <MobilePillDock activeTab={activeTab} onSelectTab={handleSelectTab} />
      </div>
    </div>
  );
}
