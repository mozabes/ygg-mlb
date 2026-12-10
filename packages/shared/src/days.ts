/** The baseball day is the Eastern calendar date: a 10:10 PM ET first pitch in LA still belongs to that day. */

const easternDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** YYYY-MM-DD in Eastern time for an instant. */
export const easternDay = (at: Date | string = new Date()): string => easternDate.format(new Date(at));

/** Adds whole days to a YYYY-MM-DD. */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const isDay = (s: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

/** The season is the calendar year it is played in. Until March, the season that counts is last year's
 *  (its standings and results are what there is to show); spring training belongs to the new one. */
export function seasonFor(day: string): number {
  const [y, m] = day.split('-').map(Number) as [number, number];
  return m >= 3 ? y : y - 1;
}

export const seasonLabel = (season: number): string => String(season);
