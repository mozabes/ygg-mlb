import { describe, expect, it } from 'vitest';
import { classify } from './broadcasters';
import { addDays, easternDay, seasonFor } from './days';
import { gameTag, postseasonRound, type Broadcast } from './types';
import { resolveWatch, type WatchPrefs } from './watch';

const ny: WatchPrefs = { market: 'New York', services: ['mlb-tv', 'apple-tv'] };
const b = (scope: Broadcast['scope'], name: string, kind: Broadcast['kind'] = 'tv'): Broadcast => ({ scope, name, kind });

describe('classify', () => {
  it.each([
    ['MLB.TV', 'mlb-tv'],
    ['Fox', 'tv'],
    ['Apple TV', 'apple-tv'],
    ['Peacock', 'peacock'],
    ['Padres.TV', 'team-app'],
    ['CLEGuardians.TV', 'team-app'],
    ['BravesVision', 'team-app'],
    ['NBC Sports Phil +', 'team-app'],
    ['YES', 'tv'],
    ['Marquee Sports Net', 'tv'],
    ['Space City Home (Alt.)', 'tv'],
    ['WPIX', 'antenna'],
    ['KFMB 8.1 (CBS)', 'antenna'],
    ['ESPN Unlmtd', 'tv'],
  ])('%s → %s', (name, svc) => {
    expect(classify(name).services[0]).toBe(svc);
    expect(classify(name).known).toBe(true);
  });

  it('flags names it does not know', () => {
    expect(classify('Some New Network')).toMatchObject({ services: ['tv'], known: false });
  });
});

describe('resolveWatch', () => {
  it('sends out-of-market games to MLB.TV, ignoring other markets’ locals', () => {
    const r = resolveWatch({ home: 'CWS', away: 'DET', broadcasts: [b('national', 'MLB.TV', 'streaming'), b('home', 'Tigers.TV'), b('away', 'CHSN')] }, ny);
    expect(r.status).toBe('watch');
    expect(r.options.map((o) => o.service)).toEqual(['mlb-tv']);
    expect(r.elsewhere).toEqual([]);
  });

  it('blacks out MLB.TV in market and says where the local game is', () => {
    const r = resolveWatch({ home: 'TOR', away: 'NYY', broadcasts: [b('national', 'MLB.TV', 'streaming'), b('away', 'YES'), b('home', 'Sportsnet')] }, ny);
    expect(r.status).toBe('none');
    expect(r.elsewhere).toEqual(['YES']);
    expect(r.note).toMatch(/blacked out on MLB\.TV/);
  });

  it('finds an Apple TV exclusive and keeps MLB.TV out of it', () => {
    const r = resolveWatch({ home: 'SEA', away: 'HOU', broadcasts: [b('national', 'Apple TV', 'streaming')] }, ny);
    expect(r.options.map((o) => o.service)).toEqual(['apple-tv']);
  });

  it('blacks out MLB.TV for every postseason game', () => {
    const r = resolveWatch({ home: 'TB', away: 'MIL', seasonType: 3, broadcasts: [b('national', 'FS1')] }, { market: null, services: ['mlb-tv'] });
    expect(r.status).toBe('none');
    expect(r.note).toMatch(/National exclusive on FS1/);
  });

  it('is tentative when nothing is posted yet', () => {
    expect(resolveWatch({ home: 'PHI', away: 'DET', broadcasts: [] }, ny).status).toBe('maybe');
    expect(resolveWatch({ home: 'NYM', away: 'DET', broadcasts: [] }, ny).status).toBe('none');
  });
});

describe('days, seasons and notes', () => {
  it('puts a late West Coast first pitch on the Eastern day', () => {
    expect(easternDay('2026-08-16T02:10:00Z')).toBe('2026-08-15');
  });
  it('adds days across months', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('counts last season until March', () => {
    expect(seasonFor('2026-12-10')).toBe(2026);
    expect(seasonFor('2027-02-20')).toBe(2026);
    expect(seasonFor('2027-03-26')).toBe(2027);
  });
  it('tags doubleheaders and series, not makeup notes', () => {
    expect(gameTag({ note: 'Doubleheader - Game 2 - Makeup from April 3' })).toBe('Doubleheader - Game 2');
    expect(gameTag({ note: 'Rain - Makeup date Jul 17' })).toBeNull();
    expect(postseasonRound({ note: 'World Series - Game 2', seasonType: 3 })).toBe('World Series');
    expect(postseasonRound({ note: 'ALDS - Game 1', seasonType: 2 })).toBeNull();
  });
});
