import { Masthead as SportsMasthead } from '@mozabes/ygg-sports/ui';
import * as theme from '../lib/theme';

/** One sticky bar (layout from ygg-sports): wordmark, sections, theme. */
export function Masthead() {
  return (
    <SportsMasthead
      league="MLB"
      theme={theme}
      links={[
        { href: '/', label: 'Today', end: true },
        { href: '/standings', label: 'Standings' },
        { href: '/postseason', label: 'Postseason' },
        { href: '/settings', label: 'Settings' },
      ]}
    />
  );
}
