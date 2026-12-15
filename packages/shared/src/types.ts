/** Shapes the server returns and the web app reads. */
import type { Division, League } from './teams';

import type { Game as SportsGame, GameDetail as SportsGameDetail, StandingsResponse as SportsStandings } from '@mozabes/ygg-sports';

export type { Broadcast, BroadcastScope, GameState, Highlight, PlayerGroup, PlayerLine, TeamBox } from '@mozabes/ygg-sports';

/** A game, plus hits and errors for the R H E columns (null before first pitch). */
export interface Game extends SportsGame {
  homeHits: number | null;
  awayHits: number | null;
  homeErrors: number | null;
  awayErrors: number | null;
}
export type GameDetail = SportsGameDetail<Game>;
export type StandingsResponse = SportsStandings<Standing>;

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
