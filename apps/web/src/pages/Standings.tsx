import { useState } from 'react';
import { Button, Heading, Link, SimpleTable, Text } from '@mozabes/ygg-ui';
import { useNavigate } from 'react-router';
import { DIVISIONS, LEAGUES, team, type League, type Standing } from '@ygg-mlb/shared';
import { Logo } from '../components/Logo';
import { useStandings } from '../lib/api';
import { formatLongDay } from '../lib/format';
import { usePrefs } from '../lib/prefs';

const pct = (s: Standing) => (s.wins + s.losses === 0 ? '.000' : (s.wins / (s.wins + s.losses)).toFixed(3).replace(/^0/, ''));
const diff = (s: Standing) => (s.rs - s.ra > 0 ? `+${s.rs - s.ra}` : String(s.rs - s.ra));
const byRecord = (a: Standing, b: Standing) => Number(pct(b)) - Number(pct(a)) || a.seed - b.seed;
/** Games behind another team, as baseball writes it: "3", "3.5", "—" for none. */
const behind = (lead: Standing, s: Standing) => {
  const g = (lead.wins - s.wins + (s.losses - lead.losses)) / 2;
  return g === 0 ? '—' : g < 0 ? `+${-g}` : String(g);
};

/** One table: a division, or a league's wild-card race. `cut` puts a heavy rule after that many rows. */
function Table({ title, rows, mine, cut, gb }: { title: string; rows: Standing[]; mine: string[]; cut?: number; gb: (s: Standing) => string }) {
  const navigate = useNavigate();
  return (
    <section aria-label={title} className="std-block">
      <Heading level={3} className="disp conf-title">{title}</Heading>
      <div className="scroll">
        <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono className="table">
          <thead>
            <tr>
              <th className="team">Team</th>
              <th>W</th>
              <th>L</th>
              <th>Pct</th>
              <th>GB</th>
              <th>Home</th>
              <th>Road</th>
              <th>L10</th>
              <th>Strk</th>
              <th>RS</th>
              <th>RA</th>
              <th>Diff</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => {
              const cls = [mine.includes(s.team) && 'mine', cut !== undefined && i === cut - 1 && 'cut-playoff'].filter(Boolean).join(' ');
              const t = team(s.team);
              return (
                // The whole row opens the team; the name stays a real link for keyboards and screen readers.
                <tr key={s.team} className={`clickable ${cls}`} onClick={() => navigate(`/teams/${s.team}`)}>
                  <td className="team">
                    <span className="with-dot">
                      <Link href={`/teams/${s.team}`}>
                        <Logo abbr={s.team} size={28} />
                        {t ? t.name : s.team}
                      </Link>
                      {s.clincher && s.clincher !== 'e' && <span className="clinch">{s.clincher}</span>}
                      {mine.includes(s.team) && <span className="mine-dot" role="img" aria-label="following" />}
                    </span>
                  </td>
                  <td>{s.wins}</td>
                  <td>{s.losses}</td>
                  <td>{pct(s)}</td>
                  <td>{gb(s)}</td>
                  <td>{s.home}</td>
                  <td>{s.road}</td>
                  <td>{s.lastTen}</td>
                  <td>{s.streak}</td>
                  <td>{s.rs}</td>
                  <td>{s.ra}</td>
                  <td>{diff(s)}</td>
                </tr>
              );
            })}
          </tbody>
        </SimpleTable>
      </div>
    </section>
  );
}

type View = 'division' | 'wildcard';

function LeagueTables({ league, name, rows, mine, view }: { league: League; name: string; rows: Standing[]; mine: string[]; view: View }) {
  const own = rows.filter((r) => r.league === league);
  const divs = DIVISIONS.map((d) => ({ d, rows: own.filter((r) => r.division === d).sort(byRecord) }));
  if (view === 'division') {
    return (
      <div className="std-conf">
        <Heading level={2} className="disp h2 conf-head">{name}</Heading>
        {divs.map(({ d, rows: r }) => (
          <Table key={d} title={`${league} ${d}`} rows={r} mine={mine} gb={(s) => behind(r[0]!, s)} />
        ))}
      </div>
    );
  }
  // Wild card: the three division leaders, then the race for three wild cards (games behind the third).
  const leaders = divs.map((x) => x.rows[0]!).filter(Boolean).sort(byRecord);
  const rest = own.filter((r) => !leaders.includes(r)).sort(byRecord);
  const third = rest[2] ?? rest[rest.length - 1];
  return (
    <div className="std-conf">
      <Heading level={2} className="disp h2 conf-head">{name}</Heading>
      <Table title="Division leaders" rows={leaders} mine={mine} gb={() => '—'} />
      <Table title="Wild card" rows={rest} mine={mine} cut={3} gb={(s) => (third ? behind(third, s) : '—')} />
    </div>
  );
}

export function Standings() {
  const { data, isPending, error } = useStandings();
  const { teams } = usePrefs();
  const [view, setView] = useState<View>('division');
  const rows = data?.rows ?? [];
  return (
    <>
      <div className="daybar">
        <Heading level={1} className="disp h1">The Standings</Heading>
        <div className="btn-row" role="group" aria-label="Standings view">
          {(['division', 'wildcard'] as const).map((v) => (
            <Button key={v} className="btn" aria-pressed={view === v} onClick={() => setView(v)}>
              {v === 'division' ? 'Division' : 'Wild card'}
            </Button>
          ))}
        </div>
      </div>
      <div style={{ height: 56 }} />
      {isPending && <Text className="empty">Loading…</Text>}
      {error && <Text className="empty">Couldn’t load standings.</Text>}
      {data && rows.length === 0 && <Text className="empty">No standings yet. The server saves them after its first sync.</Text>}
      {rows.length > 0 && (
        <>
          <div className="conf-grid">
            {LEAGUES.map((l) => (
              <LeagueTables key={l.id} league={l.id} name={l.name} rows={rows} mine={teams} view={view} />
            ))}
          </div>
          <Text className="foot">
            {view === 'wildcard' && 'Division winners and three wild cards per league make the postseason (heavy rule). Wild-card GB is behind the third spot. '}
            Clinched: <span className="clinch">z</span> bye, <span className="clinch">y</span> division, <span className="clinch">x</span> wild card.{' '}
            <span className="mine-dot" aria-hidden="true" /> teams you follow.
            {data?.day && ` As of ${formatLongDay(data.day)}.`}
          </Text>
        </>
      )}
    </>
  );
}
