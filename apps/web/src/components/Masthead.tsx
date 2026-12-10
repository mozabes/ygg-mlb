import { Link, Navbar, Stack, Text, ThemeToggle, useIsLinkActive } from '@mozabes/ygg-ui';
import type { ReactNode } from 'react';
import { easternDay, seasonFor, seasonLabel } from '@ygg-mlb/shared';
import { applyTheme, isDark } from '../lib/theme';
import { formatLongDay } from '../lib/format';
import { usePostseason } from '../lib/api';

function NavItem({ href, end, children }: { href: string; end?: boolean; children: ReactNode }) {
  const active = useIsLinkActive()(href, end);
  return (
    <Link href={href} aria-current={active ? 'page' : undefined}>
      <Text as="span" size="small" weight="semibold" tone="inherit">{children}</Text>
    </Link>
  );
}

/* The paper's masthead: title row, a heavy rule, then the section links on their own row. */
export function Masthead() {
  const today = easternDay();
  // The postseason page is in the nav once this season has postseason games.
  const post = (usePostseason().data?.games.length ?? 0) > 0;
  return (
    <Navbar
      stacked
      plainLinks
      navLabel="Main"
      brand={
        <Link href="/" className="plain">
          <Text as="span" size="5xLarge" display>
            YGG <Text as="span" size="inherit" tone="accent">MLB</Text>
          </Text>
        </Link>
      }
      actions={
        <Stack direction="row" align="center" gap="large">
          <Text as="span" size="small" mono>
            {formatLongDay(today)} · {seasonLabel(seasonFor(today))}
          </Text>
          <ThemeToggle target="html" defaultTheme={isDark() ? 'dark' : 'light'} onChange={(t) => applyTheme(t === 'light' ? 'light' : 'dark')} />
        </Stack>
      }
    >
      <NavItem href="/" end>Today</NavItem>
      <NavItem href="/standings">Standings</NavItem>
      {post && <NavItem href="/postseason">Postseason</NavItem>}
      <NavItem href="/settings">Settings</NavItem>
    </Navbar>
  );
}
