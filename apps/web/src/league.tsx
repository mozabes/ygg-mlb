/**
 * ygg-mlb's web app: what the shared pages (@mozabes/ygg-sports/ui) need to know about MLB.
 * Layouts that are MLB's own (the postseason page, the offseason box) live in pages/ and components/.
 */
import { Text } from '@mozabes/ygg-ui';
import type { StandingsSection, StandingsTable, UiLeague } from '@mozabes/ygg-sports/ui';
import {
  BOX_STATS, classify, DIVISIONS, gameTag, LEAGUES, MARKETS, periodName, resolveWatch, seasonFor, seasonLabel, serviceLabel, SERVICES, TEAMS,
  type Game, type ServiceId, type Standing,
} from '@ygg-mlb/shared';
import { Offseason } from './components/Offseason';
import { prefs } from './lib/prefs';
import * as theme from './lib/theme';

const pct = (s: Standing) => (s.wins + s.losses === 0 ? '.000' : (s.wins / (s.wins + s.losses)).toFixed(3).replace(/^0/, ''));
const diff = (s: Standing) => (s.rs - s.ra > 0 ? `+${s.rs - s.ra}` : String(s.rs - s.ra));
const byRecord = (a: Standing, b: Standing) => Number(pct(b)) - Number(pct(a)) || a.seed - b.seed;
const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n] ?? 'th'}`;
/** Games behind another team, as baseball writes it: "3", "3.5", "—" for none. */
const behind = (lead: Standing | undefined, s: Standing) => {
  if (!lead) return '—';
  const g = (lead.wins - s.wins + (s.losses - lead.losses)) / 2;
  return g === 0 ? '—' : g < 0 ? `+${-g}` : String(g);
};

/** A clinch letter (z, y, x) beside a team. */
const Clinch = ({ c }: { c: string }) => <Text as="span" size="xSmall" mono weight="semibold" tone="accent">{c}</Text>;

/** Player columns to show for each box-score group, by the source's labels, with the heading to print. */
const BATTING: [string, string][] = [['AB', 'AB'], ['R', 'R'], ['H', 'H'], ['RBI', 'RBI'], ['HR', 'HR'], ['BB', 'BB'], ['K', 'K'], ['AVG', 'AVG'], ['OBP', 'OBP'], ['SLG', 'SLG']];
const PITCHING: [string, string][] = [['IP', 'IP'], ['H', 'H'], ['R', 'R'], ['ER', 'ER'], ['BB', 'BB'], ['K', 'K'], ['HR', 'HR'], ['PC', 'PC'], ['ERA', 'ERA']];

function leagueSection(rows: Standing[], id: string, name: string, view: string): StandingsSection<Standing> {
  const own = rows.filter((r) => r.league === id);
  const divs = DIVISIONS.map((d) => ({ d, rows: own.filter((r) => r.division === d).sort(byRecord) }));
  if (view === 'division') {
    return { title: name, tables: divs.map(({ d, rows: r }): StandingsTable<Standing> => ({ title: `${id} ${d}`, rows: r, gb: (s) => behind(r[0], s) })) };
  }
  // Wild card: the three division leaders, then the race for three wild cards (games behind the third).
  const leaders = divs.map((x) => x.rows[0]!).filter(Boolean).sort(byRecord);
  const rest = own.filter((r) => !leaders.includes(r)).sort(byRecord);
  const third = rest[2] ?? rest[rest.length - 1];
  return {
    title: name,
    tables: [
      { title: 'Division leaders', rows: leaders, gb: () => '—' },
      { title: 'Wild card', rows: rest, cut: 3, gb: (s) => behind(third, s) },
    ],
  };
}

export const league: UiLeague<Game, Standing, ServiceId> = {
  id: 'ygg-mlb',
  name: 'MLB',
  highlightsFrom: 'MLB',
  schedule: 'day',
  teams: TEAMS,
  teamGroups: LEAGUES.map((l) => ({ label: l.name, teams: TEAMS.filter((t) => t.league === l.id) })),
  seasonFor,
  seasonLabel,
  days: { today: 'Today', yesterday: 'Yesterday', tomorrow: 'Tomorrow' },
  neighbors: 'today',
  offseason: <Offseason />,
  watch: {
    resolve: resolveWatch,
    services: SERVICES,
    markets: MARKETS,
    marketHelp: 'Games of teams in your market are blacked out on MLB.TV and shown on local channels and team streams instead.',
    classify,
    serviceLabel,
    postedHint: 'Broadcasters are usually posted the day before or the day of the game.',
  },
  prefs,
  theme,
  game: {
    tag: gameTag,
    periods: { min: 9, name: (i) => periodName(i) },
    lineTotals: [
      { label: 'R', value: (g, s) => (s === 'home' ? g.homeScore : g.awayScore) ?? '', strong: true },
      { label: 'H', value: (g, s) => (s === 'home' ? g.homeHits : g.awayHits) ?? '' },
      { label: 'E', value: (g, s) => (s === 'home' ? g.homeErrors : g.awayErrors) ?? '' },
    ],
    // A home team that didn't need the bottom of the 9th gets an X, as on a scoreboard.
    emptyPeriod: (g, side, i) => (g.state === 'post' && side === 'home' && i === g.homeLines.length ? 'X' : '–'),
    boxStats: BOX_STATS,
    playerColumns: (g) => (/pitch/i.test(g.name) ? PITCHING : BATTING),
    // Baseball lists players in batting order with substitutes indented after their spot.
    playerRowClass: (group, p) => (!p.starter && /bat/i.test(group.name) ? 'sub' : undefined),
    highlightLabel: (h) => `${h.kind === 'extended' ? 'Extended highlights' : 'Full game highlights'} on YouTube`,
  },
  standings: {
    views: [
      { id: 'division', label: 'Division' },
      { id: 'wildcard', label: 'Wild card' },
    ],
    sections: (rows, view) => LEAGUES.map((l) => leagueSection(rows, l.id, l.name, view)),
    teamLabel: 'name',
    teamHeading: 'Team',
    badge: (s) => (s.clincher && s.clincher !== 'e' ? <Clinch c={s.clincher} /> : null),
    columns: [
      { label: 'W', value: (s) => s.wins },
      { label: 'L', value: (s) => s.losses },
      { label: 'Pct', value: pct },
      { label: 'GB', value: (s, t) => t.gb?.(s) ?? '—' },
      { label: 'Home', value: (s) => s.home },
      { label: 'Road', value: (s) => s.road },
      { label: 'L10', value: (s) => s.lastTen },
      { label: 'Strk', value: (s) => s.streak },
      { label: 'RS', value: (s) => s.rs },
      { label: 'RA', value: (s) => s.ra },
      { label: 'Diff', value: diff },
    ],
    footnote: (view) => (
      <>
        {view === 'wildcard' && 'Division winners and three wild cards per league make the postseason (heavy rule). Wild-card GB is behind the third spot. '}
        Clinched: <Clinch c="z" /> bye, <Clinch c="y" /> division, <Clinch c="x" /> wild card.
      </>
    ),
    teamSummary: (abbr, s, rows) => {
      const t = TEAMS.find((x) => x.abbr === abbr);
      if (!t) return '';
      if (!s) return `${t.league} ${t.division}`;
      const place = rows.filter((r) => r.league === s.league && r.division === s.division).sort((a, b) => b.wins - b.losses - (a.wins - a.losses)).findIndex((r) => r.team === abbr) + 1;
      return `${s.wins}–${s.losses} · ${ordinal(place)} in the ${t.league} ${t.division} · ${s.streak}`;
    },
  },
  bracket: {
    title: 'Postseason',
    path: '/postseason',
    spec: {
      sides: ['AL', 'NL'],
      rounds: [{ name: 'Wild Card Series', bestOf: 3 }, { name: 'Division Series', bestOf: 5 }, { name: 'Championship Series', bestOf: 7 }],
      final: { name: 'World Series', bestOf: 7 },
      // ESPN's notes: "ALWC - Game 1", "NLDS - Game 3", "ALCS - Game 4 Rain - Makeup on Oct 18", "World Series - Game 2".
      place(g) {
        if (/^World Series/.test(g.note ?? '')) return 'final';
        const m = /^(AL|NL)(WC|DS|CS)\b/.exec(g.note ?? '');
        return m ? { side: m[1]!, round: ['WC', 'DS', 'CS'].indexOf(m[2]!) } : null;
      },
      entrants: (rows) =>
        Object.fromEntries((['AL', 'NL'] as const).map((l) => [l, rows.filter((r) => r.league === l && r.seed >= 1 && r.seed <= 6).map((r) => ({ team: r.team, seed: r.seed }))])),
    },
    note: 'Six teams a league: three division winners and three wild cards. The top two seeds skip the best-of-three Wild Card Series. (H) is the home team in the next game.',
  },
  about: {
    why: 'The short version: I wanted one place that answers “when is the game, and where can I watch it?”',
    rant: 'The rant: regional networks folding into MLB-run team streams, MLB.TV blackouts, national exclusives on FOX, NBC, Peacock, Apple TV and Netflix, and listings posted the day of the game.',
    does: 'Follow your teams, say where you live and what you pay for, and every game tells you how you can watch it.',
    sources:
      'Schedules, scores, standings and box scores come from ESPN’s public data; highlights are MLB’s own videos on YouTube. TV listings are whatever the schedule says, run through hand-written rules about who can see what. Nothing here is official.',
  },
};
