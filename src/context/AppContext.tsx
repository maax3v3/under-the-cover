import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ActiveGame,
  AppSettings,
  AppTab,
  Language,
  Player,
  Theme,
  WinnerType,
  WordPack,
  WordPair,
} from '../types';
import {
  deletePack as dbDeletePack,
  deletePlayer as dbDeletePlayer,
  deletePlayers as dbDeletePlayers,
  getDefaultSettings,
  loadInitialData,
  requestPersistentStorage,
  savePack as dbSavePack,
  savePacks as dbSavePacks,
  savePlayer as dbSavePlayer,
  savePlayers as dbSavePlayers,
  saveSettings as dbSaveSettings,
} from '../db/database';
import { STARTER_PACKS } from '../data/starterPacks';
import {
  checkWinnerAfterElimination,
  computeRoundPoints,
  createRound,
  getRecommendedRoleConfig,
  pickWordPair,
  PLAYER_AVATARS,
  PLAYER_COLORS,
} from '../engine/gameLogic';
import { translate, type TranslationKey } from '../i18n/translations';

interface AppContextValue {
  ready: boolean;
  isPersistentStorage: boolean;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: Theme) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;

  // Players
  players: Player[];
  addPlayer: (name: string) => void;
  togglePlayerSelection: (playerId: string) => void;
  setPlayerSelected: (playerId: string, selected: boolean) => void;
  selectAllPlayers: (selected: boolean) => void;
  removePlayer: (playerId: string) => void;
  removePlayers: (playerIds: string[]) => void;
  resetSessionScores: () => void;
  resetAllTimeStats: () => void;

  // Word Packs
  packs: WordPack[];
  togglePackEnabled: (packId: string) => void;
  resetPackPlayed: (packId: string) => void;
  resetAllPacksPlayed: () => void;
  createCustomPack: (name: string, language: Language, pairs?: WordPair[]) => WordPack;
  updateCustomPack: (pack: WordPack) => void;
  deleteCustomPack: (packId: string) => void;
  addPairsToPack: (packId: string, newPairs: WordPair[]) => void;

  // Active Game
  activeGame: ActiveGame | null;
  startNewRound: () => boolean;
  advanceReveal: () => void;
  eliminatePlayer: (playerId: string) => { isMrWhite: boolean; winner: WinnerType | null };
  resolveMrWhiteGuess: (accepted: boolean) => void;
  abortRound: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(true);
  const [isPersistentStorage, setIsPersistentStorage] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('play');
  const [settings, setSettings] = useState<AppSettings>(() => getDefaultSettings());
  const [players, setPlayers] = useState<Player[]>([]);
  const [packs, setPacks] = useState<WordPack[]>(() => {
    const defLang = getDefaultSettings().language;
    return STARTER_PACKS.map((p) => ({ ...p, enabled: p.language === defLang }));
  });
  const [activeGame, setActiveGame] = useState<ActiveGame | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const data = await loadInitialData();
        if (cancelled) return;
        setPlayers(data.players);
        setPacks(data.packs);
        setSettings(data.settings);
      } catch {
        // Fallback to in-memory starter packs if IndexedDB is unavailable (e.g., private mode)
      } finally {
        if (!cancelled) setReady(true);
      }

      // Request persistent storage in the background without blocking initial render
      requestPersistentStorage().then((persisted) => {
        if (!cancelled) setIsPersistentStorage(persisted);
      });
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync dark/light class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('utc_theme', settings.theme);
      localStorage.setItem('utc_lang', settings.language);
    } catch {
      // ignore
    }
  }, [settings.theme, settings.language]);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) =>
      translate(settings.language, key, params),
    [settings.language],
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void dbSaveSettings(next);
      return next;
    });
  }, []);

  const setLanguage = useCallback(
    (lang: Language) => {
      updateSettings({ language: lang });
      // Auto-select packs matching the new language (user can still override freely in Packs tab)
      setPacks((prev) => {
        const next = prev.map((p) => ({
          ...p,
          enabled: p.language === lang,
        }));
        void dbSavePacks(next);
        return next;
      });
    },
    [updateSettings],
  );

  const setTheme = useCallback(
    (theme: Theme) => {
      updateSettings({ theme });
    },
    [updateSettings],
  );

  // ==================== PLAYERS ====================
  const addPlayer = useCallback((rawName: string) => {
    const name = rawName.trim();
    if (!name) return;
    setPlayers((prev) => {
      const idx = prev.length;
      const newPlayer: Player = {
        id: crypto.randomUUID(),
        name,
        avatar: PLAYER_AVATARS[idx % PLAYER_AVATARS.length],
        color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
        selectedForGame: true,
        sessionScore: 0,
        sessionWins: 0,
        allTimeScore: 0,
        allTimeWins: 0,
        gamesPlayed: 0,
        createdAt: Date.now(),
      };
      void dbSavePlayer(newPlayer);
      return [...prev, newPlayer];
    });
  }, []);

  const togglePlayerSelection = useCallback((playerId: string) => {
    setPlayers((prev) => {
      const next = prev.map((p) =>
        p.id === playerId ? { ...p, selectedForGame: !p.selectedForGame } : p,
      );
      const updated = next.find((p) => p.id === playerId);
      if (updated) void dbSavePlayer(updated);
      return next;
    });
  }, []);

  const setPlayerSelected = useCallback((playerId: string, selected: boolean) => {
    setPlayers((prev) => {
      const next = prev.map((p) =>
        p.id === playerId ? { ...p, selectedForGame: selected } : p,
      );
      const updated = next.find((p) => p.id === playerId);
      if (updated) void dbSavePlayer(updated);
      return next;
    });
  }, []);

  const selectAllPlayers = useCallback((selected: boolean) => {
    setPlayers((prev) => {
      const next = prev.map((p) => ({ ...p, selectedForGame: selected }));
      void dbSavePlayers(next);
      return next;
    });
  }, []);

  const removePlayer = useCallback((playerId: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== playerId));
    void dbDeletePlayer(playerId);
  }, []);

  const removePlayers = useCallback((playerIds: string[]) => {
    const idSet = new Set(playerIds);
    setPlayers((prev) => prev.filter((p) => !idSet.has(p.id)));
    void dbDeletePlayers(playerIds);
  }, []);

  const resetSessionScores = useCallback(() => {
    setPlayers((prev) => {
      const next = prev.map((p) => ({ ...p, sessionScore: 0, sessionWins: 0 }));
      void dbSavePlayers(next);
      return next;
    });
  }, []);

  const resetAllTimeStats = useCallback(() => {
    setPlayers((prev) => {
      const next = prev.map((p) => ({
        ...p,
        allTimeScore: 0,
        allTimeWins: 0,
        gamesPlayed: 0,
      }));
      void dbSavePlayers(next);
      return next;
    });
  }, []);

  // ==================== WORD PACKS ====================
  const togglePackEnabled = useCallback((packId: string) => {
    setPacks((prev) => {
      const next = prev.map((p) => (p.id === packId ? { ...p, enabled: !p.enabled } : p));
      const updated = next.find((p) => p.id === packId);
      if (updated) void dbSavePack(updated);
      return next;
    });
  }, []);

  const resetPackPlayed = useCallback((packId: string) => {
    setPacks((prev) => {
      const next = prev.map((p) => (p.id === packId ? { ...p, usedPairIds: [] } : p));
      const updated = next.find((p) => p.id === packId);
      if (updated) void dbSavePack(updated);
      return next;
    });
  }, []);

  const resetAllPacksPlayed = useCallback(() => {
    setPacks((prev) => {
      const next = prev.map((p) => ({ ...p, usedPairIds: [] }));
      void dbSavePacks(next);
      return next;
    });
  }, []);

  const createCustomPack = useCallback(
    (name: string, language: Language, pairs: WordPair[] = []): WordPack => {
      const pack: WordPack = {
        id: `custom-${crypto.randomUUID()}`,
        name: name.trim(),
        language,
        isBuiltIn: false,
        enabled: true,
        pairs,
        usedPairIds: [],
        createdAt: Date.now(),
      };
      setPacks((prev) => [...prev, pack]);
      void dbSavePack(pack);
      return pack;
    },
    [],
  );

  const updateCustomPack = useCallback((pack: WordPack) => {
    setPacks((prev) => prev.map((p) => (p.id === pack.id ? pack : p)));
    void dbSavePack(pack);
  }, []);

  const deleteCustomPack = useCallback((packId: string) => {
    setPacks((prev) => prev.filter((p) => p.id !== packId));
    void dbDeletePack(packId);
  }, []);

  const addPairsToPack = useCallback((packId: string, newPairs: WordPair[]) => {
    setPacks((prev) => {
      const next = prev.map((p) =>
        p.id === packId ? { ...p, pairs: [...p.pairs, ...newPairs] } : p,
      );
      const updated = next.find((p) => p.id === packId);
      if (updated) void dbSavePack(updated);
      return next;
    });
  }, []);

  // ==================== GAME FLOW ====================
  const finalizeRound = useCallback(
    (game: ActiveGame, winner: WinnerType, mrWhiteWinnerId: string | null) => {
      const pointsAwarded = computeRoundPoints(
        game.players,
        winner,
        mrWhiteWinnerId,
        settings.scoring,
      );

      // Award points to roster players
      setPlayers((prev) => {
        const participantIds = new Set(game.players.map((gp) => gp.playerId));
        const next = prev.map((p) => {
          if (!participantIds.has(p.id)) return p;
          const pts = pointsAwarded[p.id] ?? 0;
          const won = pts > 0 ? 1 : 0;
          return {
            ...p,
            sessionScore: p.sessionScore + pts,
            sessionWins: p.sessionWins + won,
            allTimeScore: p.allTimeScore + pts,
            allTimeWins: p.allTimeWins + won,
            gamesPlayed: p.gamesPlayed + 1,
          };
        });
        void dbSavePlayers(next);
        return next;
      });

      const finished: ActiveGame = {
        ...game,
        phase: 'round_over',
        pendingMrWhiteId: null,
        winner,
        mrWhiteWinnerId,
        pointsAwarded,
      };
      setActiveGame(finished);
    },
    [settings.scoring],
  );

  const startNewRound = useCallback((): boolean => {
    const selectedPlayers = players.filter((p) => p.selectedForGame);
    if (selectedPlayers.length < 3) return false;

    const enabledPacks = packs.filter((p) => p.enabled);
    const picked = pickWordPair(enabledPacks);
    if (!picked) return false;

    const roleConfig = settings.useCustomRoleConfig
      ? settings.roleConfig
      : getRecommendedRoleConfig(selectedPlayers.length);

    // Mark pair as used (and reset enabled packs' used list if we exhausted them)
    setPacks((prev) => {
      const next = prev.map((p) => {
        if (!p.enabled) return p;
        const baseUsed = picked.resetPacksNeeded ? [] : p.usedPairIds;
        if (p.id === picked.pack.id) {
          return {
            ...p,
            usedPairIds: baseUsed.includes(picked.pair.id)
              ? baseUsed
              : [...baseUsed, picked.pair.id],
          };
        }
        return picked.resetPacksNeeded ? { ...p, usedPairIds: [] } : p;
      });
      void dbSavePacks(next);
      return next;
    });

    const round = createRound(
      selectedPlayers,
      roleConfig,
      picked,
      settings.mrWhiteCannotStart,
    );
    setActiveGame(round);
    setActiveTab('play');
    return true;
  }, [players, packs, settings]);

  const advanceReveal = useCallback(() => {
    setActiveGame((prev) => {
      if (!prev || prev.phase !== 'reveal') return prev;
      const updatedPlayers = prev.players.map((p, idx) =>
        idx === prev.currentRevealIndex ? { ...p, hasSeenWord: true } : p,
      );
      const nextIdx = prev.currentRevealIndex + 1;
      if (nextIdx >= prev.players.length) {
        return {
          ...prev,
          players: updatedPlayers,
          phase: 'playing',
        };
      }
      return {
        ...prev,
        players: updatedPlayers,
        currentRevealIndex: nextIdx,
      };
    });
  }, []);

  const eliminatePlayer = useCallback(
    (playerId: string): { isMrWhite: boolean; winner: WinnerType | null } => {
      if (!activeGame || activeGame.phase !== 'playing') {
        return { isMrWhite: false, winner: null };
      }
      const target = activeGame.players.find((p) => p.playerId === playerId);
      if (!target || target.eliminated) {
        return { isMrWhite: false, winner: null };
      }

      const nextElimCount = activeGame.eliminationCount + 1;
      const updatedPlayers = activeGame.players.map((p) =>
        p.playerId === playerId
          ? { ...p, eliminated: true, eliminatedOrder: nextElimCount }
          : p,
      );

      const updatedGame: ActiveGame = {
        ...activeGame,
        players: updatedPlayers,
        eliminationCount: nextElimCount,
      };

      if (target.role === 'mrwhite') {
        setActiveGame({
          ...updatedGame,
          phase: 'mrwhite_guess',
          pendingMrWhiteId: target.playerId,
        });
        return { isMrWhite: true, winner: null };
      }

      const winner = checkWinnerAfterElimination(updatedPlayers);
      if (winner) {
        finalizeRound(updatedGame, winner, null);
        return { isMrWhite: false, winner };
      }

      setActiveGame(updatedGame);
      return { isMrWhite: false, winner: null };
    },
    [activeGame, finalizeRound],
  );

  const resolveMrWhiteGuess = useCallback(
    (accepted: boolean) => {
      if (!activeGame || activeGame.phase !== 'mrwhite_guess' || !activeGame.pendingMrWhiteId) {
        return;
      }

      if (accepted) {
        finalizeRound(activeGame, 'mrwhite', activeGame.pendingMrWhiteId);
        return;
      }

      // Guess rejected: check if game is now over or continues
      const winner = checkWinnerAfterElimination(activeGame.players);
      if (winner) {
        finalizeRound(activeGame, winner, null);
      } else {
        setActiveGame({
          ...activeGame,
          phase: 'playing',
          pendingMrWhiteId: null,
        });
      }
    },
    [activeGame, finalizeRound],
  );

  const abortRound = useCallback(() => {
    setActiveGame(null);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      isPersistentStorage,
      activeTab,
      setActiveTab,
      settings,
      updateSettings,
      setLanguage,
      setTheme,
      t,
      players,
      addPlayer,
      togglePlayerSelection,
      setPlayerSelected,
      selectAllPlayers,
      removePlayer,
      removePlayers,
      resetSessionScores,
      resetAllTimeStats,
      packs,
      togglePackEnabled,
      resetPackPlayed,
      resetAllPacksPlayed,
      createCustomPack,
      updateCustomPack,
      deleteCustomPack,
      addPairsToPack,
      activeGame,
      startNewRound,
      advanceReveal,
      eliminatePlayer,
      resolveMrWhiteGuess,
      abortRound,
    }),
    [
      ready,
      isPersistentStorage,
      activeTab,
      settings,
      updateSettings,
      setLanguage,
      setTheme,
      t,
      players,
      addPlayer,
      togglePlayerSelection,
      setPlayerSelected,
      selectAllPlayers,
      removePlayer,
      removePlayers,
      resetSessionScores,
      resetAllTimeStats,
      packs,
      togglePackEnabled,
      resetPackPlayed,
      resetAllPacksPlayed,
      createCustomPack,
      updateCustomPack,
      deleteCustomPack,
      addPairsToPack,
      activeGame,
      startNewRound,
      advanceReveal,
      eliminatePlayer,
      resolveMrWhiteGuess,
      abortRound,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
