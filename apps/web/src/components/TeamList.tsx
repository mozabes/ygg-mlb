import { Heading, Link, Toggle } from '@mozabes/ygg-ui';
import { LEAGUES, TEAMS, type League } from '@ygg-mlb/shared';
import { toggleTeam, usePrefs } from '../lib/prefs';
import { Logo } from './Logo';

export function FollowButton({ abbr, name }: { abbr: string; name: string }) {
  const { teams } = usePrefs();
  const on = teams.includes(abbr);
  return (
    <Toggle pressed={on} onPressedChange={() => toggleTeam(abbr)} className="follow" aria-label={`Follow the ${name}`}>
      {on ? 'Following' : 'Follow'}
    </Toggle>
  );
}

/** Every team, American League then National, each with a follow button. Names link to the team page. */
export function TeamList() {
  const conf = (c: League) => TEAMS.filter((t) => t.league === c).sort((a, b) => a.city.localeCompare(b.city));
  return (
    <div className="conf-lists">
      {LEAGUES.map(({ id: c, name }) => (
        <section key={c}>
          <Heading level={3} className="disp conf-title">{name}</Heading>
          <div className="team-grid">
            {conf(c).map((t) => (
              <div key={t.abbr} className="team-cell">
                <Link href={`/teams/${t.abbr}`} className="team-name">
                  <Logo abbr={t.abbr} size={36} />
                  {t.city} {t.name}
                </Link>
                <FollowButton abbr={t.abbr} name={t.name} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
