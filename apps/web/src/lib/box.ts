/**
 * Player columns to show for each box-score group, by the source's labels, with the heading to
 * print. Everything else the source sends stays in the stored data.
 */
const BATTING: [string, string][] = [['AB', 'AB'], ['R', 'R'], ['H', 'H'], ['RBI', 'RBI'], ['HR', 'HR'], ['BB', 'BB'], ['K', 'K'], ['AVG', 'AVG'], ['OBP', 'OBP'], ['SLG', 'SLG']];
const PITCHING: [string, string][] = [['IP', 'IP'], ['H', 'H'], ['R', 'R'], ['ER', 'ER'], ['BB', 'BB'], ['K', 'K'], ['HR', 'HR'], ['PC', 'PC'], ['ERA', 'ERA']];

export const columnsFor = (group: string): [string, string][] => (/pitch/i.test(group) ? PITCHING : BATTING);

/** Baseball lists players in batting order with substitutes after their spot: keep that order. */
export const SPLIT_STARTERS = false;
