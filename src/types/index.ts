export type Language = 'en' | 'fr';
export type Theme = 'dark' | 'light';
export type Role = 'civilian' | 'undercover' | 'mrwhite';
export type WinnerType = 'civilians' | 'impostors' | 'mrwhite';

export interface Player {
  id: string;
  name: string;
  avatar: string;
  color: string;
  selectedForGame: boolean;
  sessionScore: number;
  sessionWins: number;
  allTimeScore: number;
  allTimeWins: number;
  gamesPlayed: number;
  createdAt: number;
}

export interface WordPair {
  id: string;
  wordA: string;
  wordB: string;
}

export interface WordPack {
  id: string;
  name: string;
  language: Language;
  isBuiltIn: boolean;
  enabled: boolean;
  pairs: WordPair[];
  usedPairIds: string[];
  createdAt: number;
}

export interface RoleConfig {
  undercoverCount: number;
  mrWhiteCount: number;
}

export interface ScoringConfig {
  civilianWin: number;
  undercoverWin: number;
  mrWhiteWin: number;
}

export interface AppSettings {
  language: Language;
  theme: Theme;
  mrWhiteCannotStart: boolean;
  scoring: ScoringConfig;
  roleConfig: RoleConfig;
  useCustomRoleConfig: boolean;
}

export interface GamePlayer {
  playerId: string;
  name: string;
  avatar: string;
  color: string;
  role: Role;
  word: string | null; // null for Mr. White
  eliminated: boolean;
  eliminatedOrder?: number;
  hasSeenWord: boolean;
}

export type GamePhase = 'reveal' | 'playing' | 'mrwhite_guess' | 'round_over';

export interface ActiveGame {
  id: string;
  packId: string;
  packName: string;
  pairId: string;
  civilianWord: string;
  undercoverWord: string;
  players: GamePlayer[];
  startingPlayerId: string;
  phase: GamePhase;
  currentRevealIndex: number;
  pendingMrWhiteId: string | null;
  winner: WinnerType | null;
  mrWhiteWinnerId: string | null;
  pointsAwarded: Record<string, number>;
  eliminationCount: number;
}

export type AppTab = 'play' | 'packs' | 'scores' | 'settings';
