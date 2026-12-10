import React from 'react';
import { BookOpen, Play, Settings, Shield, Trophy, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppTab } from '../types';
import { Button, IconButton } from '../ui';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { activeTab, setActiveTab, activeGame, settings, setTheme, setLanguage, t } = useApp();

  const isInActiveRound = activeGame !== null && activeGame.phase !== 'round_over';

  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'play', label: t('navPlay'), icon: <Play className="w-5 h-5" /> },
    { id: 'packs', label: t('navPacks'), icon: <BookOpen className="w-5 h-5" /> },
    { id: 'scores', label: t('navScores'), icon: <Trophy className="w-5 h-5" /> },
    { id: 'settings', label: t('navSettings'), icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-dvh flex flex-col overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-lg mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/20">
              <Shield className="w-4.5 h-4.5 text-slate-950 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold tracking-tight text-sm sm:text-base leading-none truncate">
                {t('appName')}
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5 truncate">
                {t('tagline')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setLanguage(settings.language === 'en' ? 'fr' : 'en')}
              title={t('languageLabel')}
              className="uppercase tracking-wide px-2.5"
            >
              {settings.language}
            </Button>
            <IconButton
              variant="subtle"
              size="sm"
              onClick={() => setTheme(settings.theme === 'dark' ? 'light' : 'dark')}
              aria-label={t('themeLabel')}
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </IconButton>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-lg mx-auto px-3 sm:px-4 pt-4 pb-24">
        {children}
      </main>

      {/* Bottom Navigation (hidden during active reveal/playing phases) */}
      {!isInActiveRound && (
        <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md safe-bottom">
          <div className="max-w-lg mx-auto px-2 pt-1.5 grid grid-cols-4 gap-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`ui-focus ui-pressable flex flex-col items-center justify-center py-1.5 rounded-xl cursor-pointer ${
                    active
                      ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10 font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {item.icon}
                  <span className="text-[11px] mt-0.5">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
