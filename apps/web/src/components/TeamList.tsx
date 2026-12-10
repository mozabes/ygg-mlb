import { Grid, Heading, Link, Row, Stack, Toggle } from '@mozabes/ygg-ui';
import { LEAGUES, TEAMS, type League } from '@ygg-mlb/shared';
import { toggleTeam, usePrefs } from '../lib/prefs';
import { Logo } from './Logo';

export function FollowButton({ abbr, name }: { abbr: string; name: string }) {
  const { teams } = usePrefs();
  const on = teams.includes(abbr);
  return (
    <Toggle pressed={on} onPressedChange={() => toggleTeam(abbr)} aria-label={`Follow the ${name}`}>
      {on ? 'Following' : 'Follow'}
    </Toggle>
  );
}

/** Every team, American League then National, each with a follow button. Names link to the team page. */
export function TeamList() {
  const conf = (c: League) => TEAMS.filter((t) => t.league === c).sort((a, b) => a.city.localeCompare(b.city));
  return (
    <Stack gap="2xLarge">
      {LEAGUES.map(({ id: c, name }) => (
        <Stack key={c} as="section" gap="small">
          <Heading level={3} size="xLarge" tone="muted">{name}</Heading>
          <Grid minColumnWidth="21rem" gap="none" className="team-grid">
            {conf(c).map((t) => (
              <Row key={t.abbr} padded={false} className="team-cell" start={<Logo abbr={t.abbr} size={36} />} end={<FollowButton abbr={t.abbr} name={t.name} />}>
                <Link href={`/teams/${t.abbr}`} className="plain">
                  {t.city} {t.name}
                </Link>
              </Row>
            ))}
          </Grid>
        </Stack>
      ))}
    </Stack>
  );
}
