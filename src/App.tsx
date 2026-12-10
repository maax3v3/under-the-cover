import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { SetupView } from './components/SetupView';
import { RevealView } from './components/RevealView';
import { PlayView } from './components/PlayView';
import { RoundOverView } from './components/RoundOverView';
import { PacksView } from './components/PacksView';
import { ScoreboardView } from './components/ScoreboardView';
import { SettingsView } from './components/SettingsView';
import { UiShowcase } from './pages/UiShowcase';

function isUiRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash.replace(/^#/, '').replace(/\/+$/, '');
  return path.endsWith('/ui') || hash === '/ui' || hash === 'ui';
}

const AppContent: React.FC = () => {
  const { ready, activeTab, activeGame } = useApp();
  const [showUi, setShowUi] = useState<boolean>(() => isUiRoute());

  useEffect(() => {
    const sync = () => setShowUi(isUiRoute());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const handleBackToApp = () => {
    const cleanPath = window.location.pathname.replace(/\/ui\/?$/, '/') || '/';
    window.history.pushState({}, '', cleanPath);
    setShowUi(false);
  };

  if (showUi) {
    return <UiShowcase onBackToApp={handleBackToApp} />;
  }

  if (!ready) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-slate-950 text-amber-400">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const renderMain = () => {
    if (activeGame && activeGame.phase !== 'round_over') {
      if (activeGame.phase === 'reveal') return <RevealView />;
      return <PlayView />;
    }

    if (activeTab === 'play') {
      if (activeGame?.phase === 'round_over') return <RoundOverView />;
      return <SetupView />;
    }
    if (activeTab === 'packs') return <PacksView />;
    if (activeTab === 'scores') return <ScoreboardView />;
    return <SettingsView />;
  };

  return <Layout>{renderMain()}</Layout>;
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
