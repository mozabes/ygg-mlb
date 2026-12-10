import { Heading, Text } from '@mozabes/ygg-ui';
import { postseasonRound, seasonLabel, type Game } from '@ygg-mlb/shared';
import { GameRow } from '../components/Games';
import { usePostseason } from '../lib/api';
import { formatShortDay, shortName, winner } from '../lib/format';

/** The rounds in the order they're played, by the names ESPN's notes use. */
const ORDER = ['Wild Card', 'ALWC', 'NLWC', 'ALDS', 'NLDS', 'ALCS', 'NLCS', 'World Series'];
const rank = (round: string) => {
  const i = ORDER.findIndex((r) => round.toUpperCase().startsWith(r.toUpperCase()));
  return i < 0 ? ORDER.length : i;
};

export interface Series {
  round: string;
  teams: [string, string];
  wins: Record<string, number>;
  games: Game[];
}

/** Groups postseason games into series: same round, same pair of teams. */
export function seriesOf(games: Game[]): Series[] {
  const map = new Map<string, Series>();
  for (const g of games) {
    const round = postseasonRound(g) ?? 'Postseason';
    const pair = [g.home, g.away].sort() as [string, string];
    const key = `${round}|${pair.join('-')}`;
    const s = map.get(key) ?? { round, teams: pair, wins: { [pair[0]]: 0, [pair[1]]: 0 }, games: [] };
    s.games.push(g);
    const w = winner(g);
    if (w) s.wins[w] = (s.wins[w] ?? 0) + 1;
    map.set(key, s);
  }
  return [...map.values()].sort((a, b) => rank(b.round) - rank(a.round) || a.games[0]!.start.localeCompare(b.games[0]!.start));
}

/** "Brewers win 4–1", "Rays lead 2–1", "Tied 1–1". */
export function seriesLine(s: Series): string {
  const [a, b] = s.teams;
  const wa = s.wins[a] ?? 0;
  const wb = s.wins[b] ?? 0;
  if (wa === wb) return `Tied ${wa}–${wb}`;
  const done = s.games.every((g) => g.state === 'post');
  const [lead, hi, lo] = wa > wb ? [a, wa, wb] : [b, wb, wa];
  return `${shortName(lead)} ${done ? 'win' : 'lead'} ${hi}–${lo}`;
}

export function Postseason() {
  const { data, isPending } = usePostseason();
  const series = seriesOf(data?.games ?? []);
  return (
    <>
      <Heading level={1} className="disp h1">Postseason</Heading>
      <Text className="mono muted lede">{data ? `${seasonLabel(data.season)} · every game is a national broadcast` : 'Loading…'}</Text>
      {!isPending && series.length === 0 && <Text className="empty">No postseason games yet this season.</Text>}
      {series.map((s, i) => (
        <section key={`${s.round}-${s.teams.join('-')}`} className={i === 0 ? '' : 'section thin'} style={i === 0 ? undefined : { marginTop: 56 }}>
          <div className="neighbor-head">
            <Heading level={2} className="disp h2">{s.round}</Heading>
            <Text as="span" className="mono muted" size="inherit">
              {seriesLine(s)} · {formatShortDay(s.games[0]!.day)}–{formatShortDay(s.games[s.games.length - 1]!.day)}
            </Text>
          </div>
          <div className="rows">
            {s.games.map((g, n) => (
              <GameRow key={g.id} game={g} label={`Game ${n + 1}`} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
