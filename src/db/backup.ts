import type { Language, WordPack, WordPair } from '../types';

export interface ParsedImportResult {
  pairs: { wordA: string; wordB: string }[];
  packName?: string;
  language?: Language;
}

function normalizePairKey(a: string, b: string): string {
  const x = a.trim().toLowerCase();
  const y = b.trim().toLowerCase();
  return x < y ? `${x}:::${y}` : `${y}:::${x}`;
}

/**
 * Smart text parser supporting comma, semicolon, pipe, or tab separators (one pair per line).
 * Avoids dash/hyphen splitting so hyphenated words (e.g. "Wi-Fi", "Loup-garou") stay intact.
 * Also handles quoted CSV cells cleanly.
 */
export function parseTextPairs(raw: string): { wordA: string; wordB: string }[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  const result: { wordA: string; wordB: string }[] = [];

  for (const line of lines) {
    let parts: string[] | null = null;

    // 1. Tab separated
    if (line.includes('\t')) {
      parts = line.split('\t');
    }
    // 2. Pipe separated
    else if (line.includes('|')) {
      parts = line.split('|');
    }
    // 3. Semicolon separated
    else if (line.includes(';')) {
      parts = line.split(';');
    }
    // 4. Comma separated (respecting simple quotes)
    else if (line.includes(',')) {
      parts = splitCsvLine(line, ',');
    }

    if (parts && parts.length >= 2) {
      const wordA = stripQuotes(parts[0].trim());
      const wordB = stripQuotes(parts[1].trim());
      // Skip common CSV headers
      if (
        (wordA.toLowerCase() === 'worda' && wordB.toLowerCase() === 'wordb') ||
        (wordA.toLowerCase() === 'word 1' && wordB.toLowerCase() === 'word 2') ||
        (wordA.toLowerCase() === 'civilian' && wordB.toLowerCase() === 'undercover') ||
        (wordA.toLowerCase() === 'mot 1' && wordB.toLowerCase() === 'mot 2')
      ) {
        continue;
      }
      if (wordA && wordB && wordA.toLowerCase() !== wordB.toLowerCase()) {
        result.push({ wordA, wordB });
      }
    }
  }

  return result;
}

function stripQuotes(s: string): string {
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).replace(/""/g, '"').trim();
  }
  return s;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

/**
 * Parse JSON or CSV/text file content into word pairs (and optional pack metadata).
 */
export function parseFileContent(content: string, filename: string): ParsedImportResult[] {
  const trimmed = content.trim();
  if (filename.toLowerCase().endsWith('.json') || trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const json = JSON.parse(trimmed);
      // Format 1: Array of packs (full backup export)
      if (Array.isArray(json) && json.length > 0 && json[0] && typeof json[0] === 'object' && 'pairs' in json[0]) {
        return json
          .map((item) => extractSingleJsonPack(item))
          .filter((r) => r.pairs.length > 0);
      }
      // Format 2: Single pack object { name, language, pairs }
      if (json && typeof json === 'object' && !Array.isArray(json) && Array.isArray(json.pairs)) {
        return [extractSingleJsonPack(json)];
      }
      // Format 3: Plain array of pairs [["Coffee", "Tea"], ...] or [{ wordA, wordB }, ...]
      if (Array.isArray(json)) {
        const pairs = extractPairsFromArray(json);
        return [{ pairs }];
      }
    } catch {
      // Fallback to text parser
    }
  }

  return [{ pairs: parseTextPairs(content) }];
}

function extractSingleJsonPack(obj: Record<string, unknown>): ParsedImportResult {
  const pairs = Array.isArray(obj.pairs) ? extractPairsFromArray(obj.pairs) : [];
  const packName = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : undefined;
  const language: Language | undefined =
    obj.language === 'en' || obj.language === 'fr' ? obj.language : undefined;
  return { pairs, packName, language };
}

function extractPairsFromArray(arr: unknown[]): { wordA: string; wordB: string }[] {
  const out: { wordA: string; wordB: string }[] = [];
  for (const item of arr) {
    if (Array.isArray(item) && item.length >= 2) {
      const a = String(item[0] ?? '').trim();
      const b = String(item[1] ?? '').trim();
      if (a && b && a.toLowerCase() !== b.toLowerCase()) out.push({ wordA: a, wordB: b });
    } else if (item && typeof item === 'object') {
      const rec = item as Record<string, unknown>;
      const a = String(rec.wordA ?? rec.word1 ?? rec.civilian ?? rec.a ?? '').trim();
      const b = String(rec.wordB ?? rec.word2 ?? rec.undercover ?? rec.b ?? '').trim();
      if (a && b && a.toLowerCase() !== b.toLowerCase()) out.push({ wordA: a, wordB: b });
    }
  }
  return out;
}

export function deduplicatePairs(
  incoming: { wordA: string; wordB: string }[],
  existing: WordPair[],
): { unique: WordPair[]; duplicateCount: number } {
  const seen = new Set(existing.map((p) => normalizePairKey(p.wordA, p.wordB)));
  const unique: WordPair[] = [];
  let duplicateCount = 0;

  for (const item of incoming) {
    const key = normalizePairKey(item.wordA, item.wordB);
    if (seen.has(key)) {
      duplicateCount++;
    } else {
      seen.add(key);
      unique.push({
        id: crypto.randomUUID(),
        wordA: item.wordA.trim(),
        wordB: item.wordB.trim(),
      });
    }
  }

  return { unique, duplicateCount };
}

export function exportPackAsJson(pack: WordPack): string {
  return JSON.stringify(
    {
      name: pack.name,
      language: pack.language,
      pairs: pack.pairs.map((p) => ({ wordA: p.wordA, wordB: p.wordB })),
    },
    null,
    2,
  );
}

export function exportPacksAsJson(packs: WordPack[]): string {
  return JSON.stringify(
    packs.map((pack) => ({
      name: pack.name,
      language: pack.language,
      pairs: pack.pairs.map((p) => ({ wordA: p.wordA, wordB: p.wordB })),
    })),
    null,
    2,
  );
}

export function exportPackAsCsv(pack: WordPack): string {
  const escapeCsv = (s: string) => {
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const header = 'Word 1,Word 2';
  const rows = pack.pairs.map((p) => `${escapeCsv(p.wordA)},${escapeCsv(p.wordB)}`);
  return [header, ...rows].join('\n');
}

export function exportPackAsText(pack: WordPack): string {
  return pack.pairs.map((p) => `${p.wordA}, ${p.wordB}`).join('\n');
}

export function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
