import { createPrefs } from '@mozabes/ygg-sports/web';
import type { ServiceId } from '@ygg-mlb/shared';

/** Followed teams, TV market and services. Kept in this browser only: no accounts. */
export const prefs = createPrefs<ServiceId>('ygg-mlb:prefs');
export const { usePrefs } = prefs;
