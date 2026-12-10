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
  it('reads the channel’s other spellings', () => {
    expect(matchHighlight('D-backs vs. Dodgers Game Highlights (3/26/26) | MLB Highlights')).toMatchObject({ away: 'AZ', home: 'LAD', day: '2026-03-26' });
    expect(matchHighlight('WHITE SOX vs. YANKEES Full Game Highlights (6/16/26) | MLB Highlights')).toMatchObject({ away: 'CWS', home: 'NYY' });
    expect(matchHighlight('Rangers vs. Phillies Game Highlights from 3/29/26')).toMatchObject({ away: 'TEX', home: 'PHI', day: '2026-03-29' });
    expect(matchHighlight('Rockies vs. Mets Game Highlights Game 1 (4/26/26) | MLB Highlights')).toEqual({ away: 'COL', home: 'NYM', day: '2026-04-26', kind: 'full', game: 1 });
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
