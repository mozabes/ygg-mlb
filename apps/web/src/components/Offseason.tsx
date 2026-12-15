import { useMemo } from 'react';
import { Link, RowList, Section, Stack, Text } from '@mozabes/ygg-ui';
import { buildBracket } from '@mozabes/ygg-sports';
import { GameRow, useLeague, useNames, usePostseason } from '@mozabes/ygg-sports/ui';
import { easternDay, seasonFor, seasonLabel, type Game, type Standing } from '@ygg-mlb/shared';

/** Shown on Today when there are no games anywhere near: how last season ended. */
export function Offseason() {
  const league = useLeague<Game, Standing>();
  const { shortName } = useNames();
  const season = seasonFor(easternDay());
  const { data } = usePostseason<Game, Standing>(season);
  const ws = useMemo(() => (data && league.bracket ? buildBracket(league.bracket.spec, data.games, data.standings).final : null), [data, league]);
  if (!ws || ws.games.length === 0) return null;
  const [a, b] = ws.teams.map((s) => s.wins ?? 0) as [number, number];
  const lead = a === b ? null : a > b ? ws.teams[0].team : ws.teams[1].team;
  const line = !lead ? `Tied ${a}–${b}` : `${shortName(lead)} ${ws.winner ? 'win' : 'lead'} ${Math.max(a, b)}–${Math.min(a, b)}`;
  return (
    <Section title={`${seasonLabel(season)} World Series`} divider="heavy">
      <Stack gap="large">
        <Stack direction="row" justify="between" align="baseline" gap="medium" wrap>
          <Text size="large" mono tone="accent">{line}</Text>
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
