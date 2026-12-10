/** The baseball day is the Eastern calendar date: a 10:10 PM ET first pitch in LA still belongs to that day. */

export { addDays, easternDay, isDay } from '@mozabes/ygg-sports';

/** The season is the calendar year it is played in. Until March, the season that counts is last year's
 *  (its standings and results are what there is to show); spring training belongs to the new one. */
export function seasonFor(day: string): number {
  const [y, m] = day.split('-').map(Number) as [number, number];
  return m >= 3 ? y : y - 1;
}

export const seasonLabel = (season: number): string => String(season);
