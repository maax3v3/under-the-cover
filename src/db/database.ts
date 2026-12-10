import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { AppSettings, Language, Player, WordPack } from '../types';
import { STARTER_PACKS } from '../data/starterPacks';

interface UnderTheCoverDB extends DBSchema {
  players: {
    key: string;
    value: Player;
  };
  packs: {
    key: string;
    value: WordPack;
  };
  settings: {
    key: string;
    value: AppSettings;
  };
}

const DB_NAME = 'under-the-cover-db';
const DB_VERSION = 1;
const SETTINGS_KEY = 'app-settings';

let dbPromise: Promise<IDBPDatabase<UnderTheCoverDB>> | null = null;

function getBrowserLanguage(): Language {
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('fr')) {
    return 'fr';
  }
  return 'en';
}

export function getDefaultSettings(): AppSettings {
  let savedLang: Language | null = null;
  let savedTheme: 'dark' | 'light' = 'dark';
  try {
    const l = localStorage.getItem('utc_lang');
    if (l === 'en' || l === 'fr') savedLang = l;
    const t = localStorage.getItem('utc_theme');
    if (t === 'light' || t === 'dark') savedTheme = t;
  } catch {
    // ignore storage errors
  }

  return {
    language: savedLang ?? getBrowserLanguage(),
    theme: savedTheme,
    mrWhiteCannotStart: true,
    scoring: {
      civilianWin: 2,
      undercoverWin: 10,
      mrWhiteWin: 6,
    },
    roleConfig: {
      undercoverCount: 1,
      mrWhiteCount: 0,
    },
    useCustomRoleConfig: false,
  };
}

export function getDB(): Promise<IDBPDatabase<UnderTheCoverDB>> {
  if (!dbPromise) {
    dbPromise = openDB<UnderTheCoverDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('players')) {
          db.createObjectStore('players', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('packs')) {
          db.createObjectStore('packs', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings');
        }
      },
    });
  }
  return dbPromise;
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    try {
      const alreadyPersisted = await navigator.storage.persisted();
      if (alreadyPersisted) return true;
      return await navigator.storage.persist();
    } catch {
      return false;
    }
  }
  return false;
}

export async function loadInitialData(): Promise<{
  players: Player[];
  packs: WordPack[];
  settings: AppSettings;
}> {
  const db = await getDB();

  let settings = await db.get('settings', SETTINGS_KEY);
  if (!settings) {
    settings = getDefaultSettings();
    await db.put('settings', settings, SETTINGS_KEY);
  }

  // Seed starter packs if missing (preserves user's enabled/used state on existing packs)
  const existingPacks = await db.getAll('packs');
  const existingMap = new Map(existingPacks.map((p) => [p.id, p]));
  let seeded = false;

  for (const starter of STARTER_PACKS) {
    if (!existingMap.has(starter.id)) {
      const packToSave: WordPack = {
        ...starter,
        enabled: starter.language === settings.language,
      };
      await db.put('packs', packToSave);
      seeded = true;
    }
  }

  const packs = seeded ? await db.getAll('packs') : existingPacks;
  packs.sort((a, b) => a.createdAt - b.createdAt);

  const players = await db.getAll('players');
  players.sort((a, b) => a.createdAt - b.createdAt);

  return { players, packs, settings };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDB();
  await db.put('settings', settings, SETTINGS_KEY);
  try {
    localStorage.setItem('utc_theme', settings.theme);
    localStorage.setItem('utc_lang', settings.language);
  } catch {
    // ignore
  }
}

export async function savePlayer(player: Player): Promise<void> {
  const db = await getDB();
  await db.put('players', player);
}

export async function savePlayers(players: Player[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('players', 'readwrite');
  await Promise.all([...players.map((p) => tx.store.put(p)), tx.done]);
}

export async function deletePlayer(playerId: string): Promise<void> {
  const db = await getDB();
  await db.delete('players', playerId);
}

export async function deletePlayers(playerIds: string[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('players', 'readwrite');
  await Promise.all([...playerIds.map((id) => tx.store.delete(id)), tx.done]);
}

export async function savePack(pack: WordPack): Promise<void> {
  const db = await getDB();
  await db.put('packs', pack);
}

export async function savePacks(packs: WordPack[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('packs', 'readwrite');
  await Promise.all([...packs.map((p) => tx.store.put(p)), tx.done]);
}

export async function deletePack(packId: string): Promise<void> {
  const db = await getDB();
  await db.delete('packs', packId);
}
