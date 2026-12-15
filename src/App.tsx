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

  const handleSignOut = () => {
    if (account) {
      try {
        sessionStorage.removeItem(`harbor_crisis_email_sent_at_${account.anonymousId}`);
      } catch {
        // Ignore
      }
    }
    saveSessionEmail(null);
    setAccount(null);
    setActiveTab('chat');
  };

  if (!account) {
    return (
      <AuthScreen
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onAuthenticated={(signedInAccount) => {
          setAccount(signedInAccount);
          setActiveTab('chat');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen harbor-canvas text-[#182226] dark:text-[#ECF2F7] flex flex-col lg:flex-row">
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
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
          onOpenMentor={() => setActiveTab('mentor')}
          onSignOut={handleSignOut}
          activeTab={activeTab}
        />

        <main className="flex-1 px-4 sm:px-8 lg:px-10 pt-6 pb-24 lg:py-7">
          {activeTab === 'chat' && (
            <ChatView
              account={account}
              language={language}
              onChangeLanguage={handleChangeLanguage}
              onOpenMentor={() => setActiveTab('mentor')}
            />
          )}
          {activeTab === 'breathe' && <BreatheView account={account} />}
          {activeTab === 'mood' && <MoodView account={account} />}
          {activeTab === 'focus' && <FocusView account={account} />}
          {activeTab === 'journal' && <JournalView account={account} />}
          {activeTab === 'sounds' && <SoundsView account={account} />}
          {activeTab === 'resources' && (
            <ResourcesView onOpenMentor={() => setActiveTab('mentor')} />
          )}
          {activeTab === 'mentor' && <MentorHandoffView account={account} />}
        </main>

        <MobilePillDock activeTab={activeTab} onSelectTab={setActiveTab} />
      </div>
    </div>
  );
}
