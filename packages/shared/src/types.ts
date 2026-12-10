/** Shapes the server returns and the web app reads. */
import type { Division, League } from './teams';

export type GameState = 'pre' | 'in' | 'post';

/** Who a broadcast is for: the whole country, or the home or away team's market. */
export type BroadcastScope = 'national' | 'home' | 'away';

export interface Broadcast {
  scope: BroadcastScope;
  /** The name as the source gives it, e.g. "DAZN IND", "Peacock", "Spectrum Sports Net". */
  name: string;
  kind: 'tv' | 'streaming';
}

export interface Game {
  id: string;
  season: number;
  /** 1 spring training, 2 regular season, 3 postseason (ESPN's numbering). */
  seasonType: number;
  /** ISO time of first pitch, UTC. */
  start: string;
  /** The day it belongs to (Eastern date), YYYY-MM-DD. */
  day: string;
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
  state: GameState;
  /** "Final", "Final/10", "Top 7th", "Postponed". */
  detail: string;
  /** Runs per inning, home and away. Extra innings are 10+; a home team that didn't bat in the 9th has 8. */
  homeLines: number[];
  awayLines: number[];
  /** Hits and errors, for the R H E columns. */
  homeHits: number | null;
  awayHits: number | null;
  homeErrors: number | null;
  awayErrors: number | null;
  homeRecord: string | null;
  awayRecord: string | null;
  venue: string | null;
  broadcasts: Broadcast[];
  /** ESPN's note on the game, e.g. "ALDS - Game 1", "Doubleheader - Game 2"; null for most games. */
  note: string | null;
  /** YouTube video id of MLB's game highlights, once posted. */
  highlight: string | null;
}

export interface Highlight {
  videoId: string;
  kind: 'full' | 'extended';
  title: string;
}

/** One player's line in one game. `stats` follows its group's `labels`. */
export interface PlayerLine {
  id: string;
  name: string;
  short: string;
  jersey: string;
  pos: string;
  starter: boolean;
  /** Didn't play; `reason` says why. */
  dnp: boolean;
  reason: string | null;
  stats: string[];
}

/** A set of player lines that share columns: batting, pitching. */
export interface PlayerGroup {
  name: string;
  labels: string[];
  players: PlayerLine[];
  totals: string[];
}

/** One team's box for one game. Team values are as displayed; keys are "batting.hits", "fielding.errors" … */
export interface TeamBox {
  team: string;
  stats: Record<string, string>;
  groups: PlayerGroup[];
}

export interface GameDetail extends Game {
  box: TeamBox[];
  highlights: Highlight[];
}

export interface Standing {
  team: string;
  league: League;
  division: Division;
  /** ESPN's league seed, tiebreakers included (1–15; 1–6 make the postseason). */
  seed: number;
  wins: number;
  losses: number;
  /** Games behind the division leader ("-" for the leader). */
  gb: string;
  /** ESPN's clinch mark: "z" bye, "y" division, "x" wild card, "e" eliminated, "" none. */
  clincher: string;
  streak: string;
  lastTen: string;
  home: string;
  road: string;
  /** Runs scored and allowed. */
  rs: number;
  ra: number;
}

export interface StandingsResponse {
  /** The day the snapshot was taken (Eastern), or null before the first one. */
  day: string | null;
  rows: Standing[];
}

/** Box stats shown on a game page, in order, with their labels. */
export const BOX_STATS: readonly { key: string; label: string; lowerIsBetter?: boolean }[] = [
  { key: 'batting.hits', label: 'Hits' },
  { key: 'batting.doubles', label: 'Doubles' },
  { key: 'batting.homeRuns', label: 'Home runs' },
  { key: 'batting.walks', label: 'Walks' },
  { key: 'batting.strikeouts', label: 'Strikeouts (batting)', lowerIsBetter: true },
  { key: 'batting.stolenBases', label: 'Stolen bases' },
  { key: 'batting.runnersLeftOnBase', label: 'Left on base', lowerIsBetter: true },
  { key: 'pitching.strikeouts', label: 'Strikeouts (pitching)' },
  { key: 'pitching.walks', label: 'Walks allowed', lowerIsBetter: true },
  { key: 'pitching.pitches', label: 'Pitches', lowerIsBetter: true },
  { key: 'fielding.errors', label: 'Errors', lowerIsBetter: true },
  { key: 'fielding.doublePlays', label: 'Double plays' },
];

/** Innings are numbered: 1 … 9, then 10, 11 … */
export const periodName = (i: number): string => String(i + 1);

/** A short tag for a game ESPN notes ("ALDS - Game 1", "Doubleheader - Game 2"); null for ordinary games. */
export function gameTag(g: { note: string | null }): string | null {
  const n = g.note?.trim();
  if (!n || /makeup date|^rain/i.test(n)) return null;
  const short = n.replace(/ - Makeup from .*$/i, '');
  return short.length > 40 ? `${short.slice(0, 38)}…` : short;
}

/** The postseason round of a game, from its note: "Wild Card", "ALDS", "NLCS", "World Series"; null otherwise. */
export function postseasonRound(g: { note: string | null; seasonType: number }): string | null {
  if (g.seasonType !== 3) return null;
  const m = /^(.*?)\s*-\s*Game\s+\d+/i.exec(g.note ?? '');
  return m ? m[1]!.trim() : (g.note?.trim() || 'Postseason');
}
