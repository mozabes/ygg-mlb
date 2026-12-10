import { Link, RowList, Section, Stack, Text } from '@mozabes/ygg-ui';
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
    <Section title={`${seasonLabel(season)} World Series`} divider="heavy">
      <Stack gap="large">
        <Stack direction="row" justify="between" align="baseline" gap="medium" wrap>
          <Text size="large" mono tone="accent">{seriesLine(ws)}</Text>
          <Link href="/postseason" variant="muted">
            <Text as="span" size="xSmall" mono tone="inherit">The whole postseason →</Text>
          </Link>
        </Stack>
        <RowList>
          {ws.games.map((g, n) => (
            <GameRow key={g.id} game={g} label={`Game ${n + 1}`} />
          ))}
        </RowList>
      </Stack>
    </Section>
  );
}
