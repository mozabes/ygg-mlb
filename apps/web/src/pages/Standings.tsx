import { useState } from 'react';
import { EmptyState, Heading, Link, PageHeader, SimpleTable, Stack, Text, Toggle } from '@mozabes/ygg-ui';
import { DIVISIONS, LEAGUES, team, type League, type Standing } from '@ygg-mlb/shared';
import { MineDot } from '../components/Games';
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

/** A clinch letter (z, y, x) beside a team. */
const Clinch = ({ c }: { c: string }) => <Text as="span" size="xSmall" mono weight="semibold" tone="accent">{c}</Text>;

/** One table: a division, or a league's wild-card race. `cut` puts a heavy rule after that many rows. */
function Table({ title, rows, mine, cut, gb }: { title: string; rows: Standing[]; mine: string[]; cut?: number; gb: (s: Standing) => string }) {
  return (
    <Stack as="section" aria-label={title} gap="small">
      <Heading level={3} size="xLarge" tone="muted">{title}</Heading>
      <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono stickyColumn>
        <thead>
          <tr>
            <th>Team</th>
            {['W', 'L', 'Pct', 'GB', 'Home', 'Road', 'L10', 'Strk', 'RS', 'RA', 'Diff'].map((h) => (
              <th key={h} data-align="end">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((s, i) => {
            const t = team(s.team);
            return (
              // The whole row opens the team; the name is the real link for keyboards and screen readers.
              <tr key={s.team} data-highlight={mine.includes(s.team) || undefined} data-break={cut !== undefined && i === cut - 1 ? 'strong' : undefined}>
                <td>
                  <Stack direction="row" align="center" gap="small">
                    <Logo abbr={s.team} size={28} />
                    <Link href={`/teams/${s.team}`} data-row-link className="plain">
                      <Text as="span" size="small" weight="semibold" tone="inherit">{t ? t.name : s.team}</Text>
                    </Link>
                    {s.clincher && s.clincher !== 'e' && <Clinch c={s.clincher} />}
                    {mine.includes(s.team) && <MineDot />}
                  </Stack>
                </td>
                {[s.wins, s.losses, pct(s), gb(s), s.home, s.road, s.lastTen, s.streak, s.rs, s.ra, diff(s)].map((v, k) => (
                  <td key={k} data-align="end">{v}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </SimpleTable>
    </Stack>
  );
}

type View = 'division' | 'wildcard';

function LeagueTables({ league, name, rows, mine, view }: { league: League; name: string; rows: Standing[]; mine: string[]; view: View }) {
  const own = rows.filter((r) => r.league === league);
  const divs = DIVISIONS.map((d) => ({ d, rows: own.filter((r) => r.division === d).sort(byRecord) }));
  if (view === 'division') {
    return (
      <Stack gap="2xLarge">
        <Heading level={2} size="3xLarge">{name}</Heading>
        {divs.map(({ d, rows: r }) => (
          <Table key={d} title={`${league} ${d}`} rows={r} mine={mine} gb={(s) => behind(r[0]!, s)} />
        ))}
      </Stack>
    );
  }
  // Wild card: the three division leaders, then the race for three wild cards (games behind the third).
  const leaders = divs.map((x) => x.rows[0]!).filter(Boolean).sort(byRecord);
  const rest = own.filter((r) => !leaders.includes(r)).sort(byRecord);
  const third = rest[2] ?? rest[rest.length - 1];
  return (
    <Stack gap="2xLarge">
      <Heading level={2} size="3xLarge">{name}</Heading>
      <Table title="Division leaders" rows={leaders} mine={mine} gb={() => '—'} />
      <Table title="Wild card" rows={rest} mine={mine} cut={3} gb={(s) => (third ? behind(third, s) : '—')} />
    </Stack>
  );
}

export function Standings() {
  const { data, isPending, error } = useStandings();
  const { teams } = usePrefs();
  const [view, setView] = useState<View>('division');
  const rows = data?.rows ?? [];
  return (
    <Stack gap="4xLarge">
      <PageHeader
        title="The Standings"
        size="6xLarge"
        subtitle={data?.day ? <Text as="span" size="small" mono tone="muted">As of {formatLongDay(data.day)}</Text> : undefined}
        actions={
          <Stack direction="row" gap="small" role="group" aria-label="Standings view">
            {(['division', 'wildcard'] as const).map((v) => (
              <Toggle key={v} pressed={view === v} onPressedChange={() => setView(v)}>
                {v === 'division' ? 'Division' : 'Wild card'}
              </Toggle>
            ))}
          </Stack>
        }
      />
      {isPending && <Text tone="muted">Loading…</Text>}
      {error && <EmptyState title="Couldn’t load standings" />}
      {data && rows.length === 0 && <EmptyState title="No standings yet" description="The server saves them after its first sync." />}
      {rows.length > 0 && (
        <>
          {/* 12 columns: the leagues stack. */}
          <Stack gap="4xLarge">
            {LEAGUES.map((l) => (
              <LeagueTables key={l.id} league={l.id} name={l.name} rows={rows} mine={teams} view={view} />
            ))}
          </Stack>
          <Text size="small" tone="muted" className="narrow-copy">
            {view === 'wildcard' && 'Division winners and three wild cards per league make the postseason (heavy rule). Wild-card GB is behind the third spot. '}
            Clinched: <Clinch c="z" /> bye, <Clinch c="y" /> division, <Clinch c="x" /> wild card. <MineDot /> teams you follow.
          </Text>
        </>
      )}
    </Stack>
  );
}
