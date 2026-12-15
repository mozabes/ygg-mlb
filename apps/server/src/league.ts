/**
 * ygg-mlb's server: everything that is MLB's. The database, sync, scheduler, API and serving come
 * from @mozabes/ygg-sports/server; this says which ESPN feed, the R H E fields, how a standings
 * row reads and how MLB highlight titles name games.
 */
import { createSportsServer, num, type ServerLeague } from '@mozabes/ygg-sports/server';
import { CHANNEL_ID, matchHighlight, seasonFor, teamByEspnId, TEAMS, type Game, type Standing } from '@ygg-mlb/shared';

const league: ServerLeague<Game, Standing> = {
  id: 'ygg-mlb',
  port: 4003,
  schedule: 'day',
  teamCount: TEAMS.length,
  seasonFor,
  nextSlate: true,
  espn: {
    sport: 'baseball/mlb',
    abbrFor: (id) => teamByEspnId(id)?.abbr,
    // Hits and errors for the R H E columns.
    gameExtra: (_ev, comp, h, a) => {
      const pre = comp.status?.type?.state === 'pre';
      return {
        homeHits: pre ? null : num(h?.hits),
        awayHits: pre ? null : num(a?.hits),
        homeErrors: pre ? null : num(h?.errors),
        awayErrors: pre ? null : num(a?.errors),
      };
    },
    groupNames: { batting: 'Batting', pitching: 'Pitching' },
    standingsQuery: 'level=3',
    standingsRow: (abbr, s) => {
      const t = TEAMS.find((x) => x.abbr === abbr)!;
      return {
        team: abbr,
        league: t.league,
        division: t.division,
        seed: s.value('playoffSeed'),
        wins: s.value('wins'),
        losses: s.value('losses'),
        gb: s.shown('gamesBehind') || '-',
        clincher: s.shown('clincher'),
        streak: s.shown('streak'),
        lastTen: s.shown('Last Ten Games'),
        home: s.shown('Home'),
        road: s.shown('Road'),
        rs: s.value('pointsFor'),
        ra: s.value('pointsAgainst'),
      };
    },
  },
  // Before the shared store, hits and errors had columns of their own: carry them into `extra` once.
  migrate(db) {
    const cols = (db.prepare('PRAGMA table_info(games)').all() as { name: string }[]).map((c) => c.name);
    if (!cols.includes('home_hits')) return;
    db.exec(`UPDATE games SET extra = json_object('homeHits', home_hits, 'awayHits', away_hits, 'homeErrors', home_errors, 'awayErrors', away_errors)
             WHERE extra = '{}'`);
    for (const c of ['home_hits', 'away_hits', 'home_errors', 'away_errors']) db.exec(`ALTER TABLE games DROP COLUMN ${c}`);
  },
  highlights: {
    channelId: CHANNEL_ID,
    match(title) {
      const m = matchHighlight(title);
      return m && { teams: [m.away, m.home], day: m.day ?? undefined, kind: m.kind, game: m.game };
    },
  },
};

export const server = createSportsServer(league, import.meta.url);
