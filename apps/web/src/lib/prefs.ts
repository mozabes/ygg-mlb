import { createPrefs, type Prefs as SportsPrefs } from '@mozabes/ygg-sports/web';
import type { ServiceId } from '@ygg-mlb/shared';

/** Followed teams, TV market and services. Kept in this browser only: no accounts. */
export type Prefs = SportsPrefs<ServiceId>;

export const { usePrefs, setPrefs, toggleTeam, toggleService } = createPrefs<ServiceId>('ygg-mlb:prefs');
