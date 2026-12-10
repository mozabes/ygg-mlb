import { describe, expect, it } from 'vitest';
import { matchHighlight } from './highlights';

describe('matchHighlight', () => {
  it('reads a game highlights title', () => {
    expect(matchHighlight('Tigers vs. White Sox Game Highlights (8/15/26) | MLB Highlights')).toEqual({
      away: 'DET', home: 'CWS', day: '2026-08-15', kind: 'full',
    });
  });
  it('reads postseason titles', () => {
    expect(matchHighlight('Brewers vs. Rays World Series Game 5 Highlights (10/31/26) | MLB Highlights')).toMatchObject({
      away: 'MIL', home: 'TB', day: '2026-10-31',
    });
  });
  it('forgives small typos in team names', () => {
    expect(matchHighlight('Dodgers vs. Diamondbakcs Game Highlights (4/4/26) | MLB Highlights')).toMatchObject({ away: 'LAD', home: 'AZ' });
  });
  it('ignores clips, features and full-game replays', () => {
    expect(matchHighlight('FULL 2026 WORLD SERIES GAME 5: Milwaukee’s wait is over! Brewers win World Series (Brewers vs. Rays)')).toBeNull();
    expect(matchHighlight('2 HOURS of AMAZING DEFENSE! (MLB\'s best web gems! 💎) | MLB Highlights')).toBeNull();
    expect(matchHighlight('Team Venezuela vs. Team Italy: Full Game (3/16/2026) | 2026 World Baseball Classic')).toBeNull();
  });
});
