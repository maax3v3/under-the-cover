import type {
  ActiveGame,
  AppSettings,
  GamePlayer,
  Player,
  Role,
  RoleConfig,
  WinnerType,
  WordPack,
  WordPair,
} from '../types';

export const PLAYER_AVATARS = [
  '🕵️', '🦊', '🦉', '🐺', '🐱', '🐼', '🦁', '🐸',
  '🐙', '🦄', '🐝', '🐧', '🦝', '🐻', '🐨', '🐯',
];

export const PLAYER_COLORS = [
  '#f59e0b', // amber
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#10b981', // emerald
  '#8b5cf6', // violet
  '#f97316', // orange
  '#3b82f6', // blue
  '#ef4444', // red
  '#14b8a6', // teal
  '#a855f7', // purple
];

/**
 * Smart default role distribution based on total player count (classic Undercover balance).
 */
export function getRecommendedRoleConfig(playerCount: number): RoleConfig {
  if (playerCount <= 4) {
    return { undercoverCount: 1, mrWhiteCount: 0 };
  }
  if (playerCount <= 6) {
    return { undercoverCount: 1, mrWhiteCount: 1 };
  }
  if (playerCount <= 8) {
    return { undercoverCount: 2, mrWhiteCount: 1 };
  }
  if (playerCount <= 10) {
    return { undercoverCount: 2, mrWhiteCount: 2 };
  }
  return {
    undercoverCount: Math.max(2, Math.floor(playerCount * 0.25)),
    mrWhiteCount: Math.max(1, Math.floor(playerCount * 0.15)),
  };
}

/**
 * Clamp custom role counts so there are always at least 2 Civilians and at least 1 impostor.
 * If `preferredField` is provided and adding one exceeds maxImpostors, swaps a slot from the other impostor role.
 */
export function clampRoleConfig(
  playerCount: number,
  config: RoleConfig,
  preferredField?: 'undercoverCount' | 'mrWhiteCount',
): RoleConfig {
  const maxImpostors = Math.max(1, playerCount - 2);
  let undercoverCount = Math.max(0, Math.min(config.undercoverCount, maxImpostors));
  let mrWhiteCount = Math.max(0, Math.min(config.mrWhiteCount, maxImpostors));

  if (undercoverCount + mrWhiteCount > maxImpostors) {
    if (preferredField === 'mrWhiteCount') {
      undercoverCount = Math.max(0, maxImpostors - mrWhiteCount);
    } else {
      mrWhiteCount = Math.max(0, maxImpostors - undercoverCount);
    }
  }

  if (undercoverCount + mrWhiteCount === 0) {
    if (preferredField === 'undercoverCount') {
      mrWhiteCount = 1;
    } else {
      undercoverCount = 1;
    }
  }

  return { undercoverCount, mrWhiteCount };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface PickedWordPair {
  pack: WordPack;
  pair: WordPair;
  resetPacksNeeded: boolean;
}

/**
 * Pick a random unplayed word pair from enabled packs.
 * If all pairs in enabled packs were played, signals that played history will auto-reset.
 */
export function pickWordPair(enabledPacks: WordPack[]): PickedWordPair | null {
  const nonEmptyPacks = enabledPacks.filter((p) => p.pairs.length > 0);
  if (nonEmptyPacks.length === 0) return null;

  const unplayedPool: { pack: WordPack; pair: WordPair }[] = [];
  for (const pack of nonEmptyPacks) {
    const usedSet = new Set(pack.usedPairIds);
    for (const pair of pack.pairs) {
      if (!usedSet.has(pair.id)) {
        unplayedPool.push({ pack, pair });
      }
    }
  }

  if (unplayedPool.length > 0) {
    const chosen = unplayedPool[Math.floor(Math.random() * unplayedPool.length)];
    return { pack: chosen.pack, pair: chosen.pair, resetPacksNeeded: false };
  }

  // All pairs played: reshuffle from all pairs in enabled packs
  const fullPool: { pack: WordPack; pair: WordPair }[] = [];
  for (const pack of nonEmptyPacks) {
    for (const pair of pack.pairs) {
      fullPool.push({ pack, pair });
    }
  }
  const chosen = fullPool[Math.floor(Math.random() * fullPool.length)];
  return { pack: chosen.pack, pair: chosen.pair, resetPacksNeeded: true };
}

/**
 * Create a brand-new ActiveGame round.
 */
export function createRound(
  selectedPlayers: Player[],
  roleConfig: RoleConfig,
  picked: PickedWordPair,
  mrWhiteCannotStart: boolean,
): ActiveGame {
  const clamped = clampRoleConfig(selectedPlayers.length, roleConfig);
  const civilianCount = selectedPlayers.length - clamped.undercoverCount - clamped.mrWhiteCount;

  // Randomize which word in the pair is Civilian vs Undercover
  const swap = Math.random() < 0.5;
  const civilianWord = swap ? picked.pair.wordB : picked.pair.wordA;
  const undercoverWord = swap ? picked.pair.wordA : picked.pair.wordB;

  const roles: Role[] = [
    ...Array<Role>(civilianCount).fill('civilian'),
    ...Array<Role>(clamped.undercoverCount).fill('undercover'),
    ...Array<Role>(clamped.mrWhiteCount).fill('mrwhite'),
  ];

  const shuffledRoles = shuffle(roles);
  const shuffledPlayers = shuffle(selectedPlayers);

  const gamePlayers: GamePlayer[] = shuffledPlayers.map((p, idx) => {
    const role = shuffledRoles[idx];
    return {
      playerId: p.id,
      name: p.name,
      avatar: p.avatar,
      color: p.color,
      role,
      word: role === 'civilian' ? civilianWord : role === 'undercover' ? undercoverWord : null,
      eliminated: false,
      hasSeenWord: false,
    };
  });

  // Pick starting player
  const eligibleStarters = mrWhiteCannotStart
    ? gamePlayers.filter((p) => p.role !== 'mrwhite')
    : gamePlayers;
  const starterPool = eligibleStarters.length > 0 ? eligibleStarters : gamePlayers;
  const startingPlayer = starterPool[Math.floor(Math.random() * starterPool.length)];

  return {
    id: crypto.randomUUID(),
    packId: picked.pack.id,
    packName: picked.pack.name,
    pairId: picked.pair.id,
    civilianWord,
    undercoverWord,
    players: gamePlayers,
    startingPlayerId: startingPlayer.playerId,
    phase: 'reveal',
    currentRevealIndex: 0,
    pendingMrWhiteId: null,
    winner: null,
    mrWhiteWinnerId: null,
    pointsAwarded: {},
    eliminationCount: 0,
  };
}

/**
 * Normalize player names for case-insensitive, accent-insensitive comparison.
 */
export function normalizeName(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalize text for case-insensitive, accent-insensitive, whitespace-trimmed comparison.
 */
export function normalizeGuess(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isMrWhiteGuessCorrect(guess: string, civilianWord: string): boolean {
  const normGuess = normalizeGuess(guess);
  const normTarget = normalizeGuess(civilianWord);
  if (!normGuess || !normTarget) return false;
  return normGuess === normTarget;
}

/**
 * Classic Undercover win check after an elimination (excluding Mr. White's instant guess win):
 * - Civilians win when 0 Undercovers and 0 Mr. Whites remain alive.
 * - Impostors (Undercover + Mr. White) win when <= 1 Civilian remains alive.
 */
export function checkWinnerAfterElimination(players: GamePlayer[]): WinnerType | null {
  const alive = players.filter((p) => !p.eliminated);
  const aliveCivilians = alive.filter((p) => p.role === 'civilian').length;
  const aliveImpostors = alive.filter((p) => p.role === 'undercover' || p.role === 'mrwhite').length;

  if (aliveImpostors === 0) {
    return 'civilians';
  }
  if (aliveCivilians <= 1) {
    return 'impostors';
  }
  return null;
}

/**
 * Compute points awarded to each player at the end of a round.
 */
export function computeRoundPoints(
  players: GamePlayer[],
  winner: WinnerType,
  mrWhiteWinnerId: string | null,
  scoring: AppSettings['scoring'],
): Record<string, number> {
  const points: Record<string, number> = {};

  for (const p of players) {
    if (winner === 'civilians') {
      points[p.playerId] = p.role === 'civilian' ? scoring.civilianWin : 0;
    } else if (winner === 'mrwhite') {
      points[p.playerId] = p.playerId === mrWhiteWinnerId ? scoring.mrWhiteWin : 0;
    } else if (winner === 'impostors') {
      if (p.role === 'undercover') {
        points[p.playerId] = scoring.undercoverWin;
      } else if (p.role === 'mrwhite') {
        // Surviving Mr. White wins alongside impostors
        points[p.playerId] = !p.eliminated ? scoring.mrWhiteWin : 0;
      } else {
        points[p.playerId] = 0;
      }
    }
  }

  return points;
}
