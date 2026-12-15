import { Masthead as SportsMasthead } from '@mozabes/ygg-sports/ui';
import { easternDay, seasonFor, seasonLabel } from '@ygg-mlb/shared';
import * as theme from '../lib/theme';
import { formatLongDay } from '@mozabes/ygg-sports/ui';

/* The paper's masthead (layout from ygg-sports): title row, a heavy rule, then the section links. */
export function Masthead() {
  const today = easternDay();
  return (
    <SportsMasthead
      league="MLB"
      theme={theme}
      dateline={`${formatLongDay(today)} · ${seasonLabel(seasonFor(today))}`}
      links={[
        { href: '/', label: 'Today', end: true },
        { href: '/standings', label: 'Standings' },
        { href: '/postseason', label: 'Postseason' },
        { href: '/settings', label: 'Settings' },
      ]}
    />
  );
}
