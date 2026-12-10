import { Heading, Link, Text } from '@mozabes/ygg-ui';
import { easternDay, seasonFor, seasonLabel } from '@ygg-mlb/shared';
import { usePostseason } from '../lib/api';
import { seriesLine, seriesOf } from '../pages/Postseason';
import { GameRow } from './Games';

/** Shown on Today when there are no games anywhere near: how last season ended. */
export function Offseason() {
  const season = seasonFor(easternDay());
  const { data } = usePostseason(season);
  const ws = seriesOf(data?.games ?? []).find((s) => /world series/i.test(s.round));
  if (!ws) return null;
  return (
    <section className="section">
      <div className="neighbor-head">
        <Heading level={2} className="disp h2">{seasonLabel(season)} World Series</Heading>
        <Link href="/postseason" className="mono muted" style={{ fontSize: 13 }}>
          The whole postseason →
        </Link>
      </div>
      <Text className="mono lede accent" style={{ marginBottom: 24 }}>{seriesLine(ws)}</Text>
      <div className="rows">
        {ws.games.map((g, n) => (
          <GameRow key={g.id} game={g} label={`Game ${n + 1}`} />
        ))}
      </div>
    </section>
  );
}
