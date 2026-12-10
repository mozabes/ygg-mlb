import { TEAMS } from './teams';

/**
 * Matches MLB YouTube upload titles to games. The channel titles game highlights like
 *   "Tigers vs. White Sox Game Highlights (8/15/26) | MLB Highlights"
 *   "Brewers vs. Rays World Series Game 5 Highlights (10/31/26) | MLB Highlights"
 *   "WHITE SOX vs. YANKEES Full Game Highlights (6/16/26) | MLB Highlights"
 *   "Rockies vs. Mets Game Highlights Game 1 (4/26/26)" (doubleheaders), "… Game Highlights from 3/29/26"
 * Anything else (clips, features, full-game replays) returns null. The team order isn't trusted:
 * the game is found by the pair and the date either way round; a doubleheader's "Game 2" is the later game.
 */
export interface HighlightMatch {
  away: string;
  home: string;
  /** The game's Eastern day, YYYY-MM-DD. */
  day: string;
  kind: 'full' | 'extended';
  /** Which game of a doubleheader (1 or 2), when the title says. */
  game?: number;
}

/** Edit distance, for the channel's occasional typos. */
function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length]!;
}

/** Short names the channel uses. */
const ALIASES: Record<string, string> = { 'd-backs': 'AZ', dbacks: 'AZ', 'd backs': 'AZ', "a's": 'ATH', jays: 'TOR' };

/** Exact nickname (or city, when only one team has it) first; otherwise the single closest nickname within 2 edits. */
const byNick = (nick: string): string | undefined => {
  const n = nick.trim().toLowerCase().replace(/\s+/g, ' ');
  const cities = TEAMS.filter((t) => t.city.toLowerCase() === n);
  const exact = TEAMS.find((t) => t.name.toLowerCase() === n) ?? (cities.length === 1 ? cities[0] : undefined);
  if (exact) return exact.abbr;
  if (ALIASES[n]) return ALIASES[n];
  const close = TEAMS.map((t) => ({ abbr: t.abbr, d: distance(n, t.name.toLowerCase()) })).filter((x) => x.d <= 2);
  return close.length === 1 ? close[0]!.abbr : undefined;
};

/** The team named at the start of `words` (longest nickname first), and how many words it took. */
function leadingTeam(words: string[]): string | undefined {
  for (let k = Math.min(3, words.length); k >= 1; k--) {
    const abbr = byNick(words.slice(0, k).join(' '));
    if (abbr) return abbr;
  }
  return undefined;
}

export function matchHighlight(title: string): HighlightMatch | null {
  const m = /^(.+?)\s+(?:vs\.?|at|@)\s+(.+?)\bHighlights(?:\s+Game\s+(\d))?\s*(?:\(|from\s+)(\d{1,2})\/(\d{1,2})\/(\d{2,4})\)?/i.exec(title);
  if (!m) return null;
  const away = byNick(m[1]!);
  const home = leadingTeam(m[2]!.trim().split(/\s+/));
  if (!away || !home || away === home) return null;
  const year = m[6]!.length === 2 ? `20${m[6]}` : m[6]!;
  const day = `${year}-${m[4]!.padStart(2, '0')}-${m[5]!.padStart(2, '0')}`;
  return m[3] ? { away, home, day, kind: 'full', game: Number(m[3]) } : { away, home, day, kind: 'full' };
}

/** MLB's YouTube channel, and its uploads playlist (UC… → UU…). */
export const CHANNEL_ID = 'UCoLrcjPV5PbUrUyXq5mjc_A';
export const UPLOADS_PLAYLIST = `UU${CHANNEL_ID.slice(2)}`;
