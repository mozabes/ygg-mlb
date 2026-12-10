/**
 * HAND-MAINTAINED. Maps broadcaster names, as the schedule source spells them, to the services
 * that carry them. This file is the heart of "where do I watch": when a new name shows up as
 * "unknown" on a game page, add a rule here, with a test. Rules are tried in order; the first match wins.
 *
 * Rights from 2026: FOX/FS1, TBS/truTV (on HBO Max), NBC/Peacock (Sunday nights), Netflix (events),
 * Apple TV (Friday nights) and ESPN (midweek games; ESPN also sells MLB.TV). MLB.TV carries every
 * out-of-market game that isn't a national exclusive. Many teams' local TV is now MLB-produced and
 * streams in-market as "<Team>.TV". Postseason games are all national exclusives. Check each spring.
 */

export type ServiceId =
  | 'mlb-tv'
  | 'fox'
  | 'hbo-max'
  | 'peacock'
  | 'apple-tv'
  | 'netflix'
  | 'espn'
  | 'mlb-network'
  | 'team-app'
  | 'tv'
  | 'antenna';

export interface Service {
  id: ServiceId;
  label: string;
  help: string;
}

export const SERVICES: readonly Service[] = [
  { id: 'mlb-tv', label: 'MLB.TV', help: 'Every out-of-market game. Local games and national exclusives are blacked out.' },
  { id: 'fox', label: 'Fox One', help: 'FOX and FS1 games, streaming.' },
  { id: 'hbo-max', label: 'HBO Max', help: 'TBS and truTV games stream here.' },
  { id: 'peacock', label: 'Peacock', help: 'NBC’s Sunday night games.' },
  { id: 'apple-tv', label: 'Apple TV', help: 'Friday Night Baseball.' },
  { id: 'netflix', label: 'Netflix', help: 'Opening night, the Home Run Derby and a few special games.' },
  { id: 'espn', label: 'ESPN app', help: 'ESPN and ABC games, with an ESPN subscription.' },
  { id: 'mlb-network', label: 'MLB Network', help: 'The league’s channel.' },
  { id: 'team-app', label: 'Team streams', help: 'A team’s own in-market stream (“Padres.TV”, “BravesVision”). In-market only.' },
  { id: 'tv', label: 'Cable or live TV', help: 'A TV provider: national cable channels and regional sports networks.' },
  { id: 'antenna', label: 'Antenna', help: 'Free over-the-air local stations, and FOX, NBC and ABC.' },
];

/** The out-of-market package: ESPN lists it as a national broadcast on nearly every game. */
export const PASS: ServiceId = 'mlb-tv';
export const PASS_LABEL = 'MLB.TV';
/** Every postseason game is a national exclusive: the package carries none of them. */
export const POSTSEASON_EXCLUSIVE = true;

export const serviceLabel = (id: ServiceId): string => SERVICES.find((s) => s.id === id)?.label ?? id;

export interface BroadcasterRule {
  match: RegExp;
  /** Any one of these services gets you the broadcast. */
  services: ServiceId[];
  /** A national broadcast that blacks the game out on the out-of-market package. */
  exclusive?: boolean;
  /** The out-of-market package itself; the resolver decides when it applies. */
  pass?: boolean;
}

export const BROADCASTER_RULES: readonly BroadcasterRule[] = [
  { match: /^MLB\.TV$/i, services: ['mlb-tv'], pass: true },
  { match: /^Fox$/i, services: ['tv', 'antenna', 'fox'], exclusive: true },
  { match: /^FS1$/i, services: ['tv', 'fox'] },
  { match: /^TBS$|^truTV$|^(HBO )?Max$/i, services: ['tv', 'hbo-max'] },
  { match: /^NBC$/i, services: ['tv', 'antenna', 'peacock'], exclusive: true },
  { match: /Peacock/i, services: ['peacock'], exclusive: true },
  { match: /^Apple TV/i, services: ['apple-tv'], exclusive: true },
  { match: /^Netflix$/i, services: ['netflix'], exclusive: true },
  { match: /^ABC$/i, services: ['tv', 'antenna', 'espn'], exclusive: true },
  { match: /^ESPN\s?2?$|^ESPN Deportes$|^ESPN Unl/i, services: ['tv', 'espn'] },
  { match: /^MLB Net/i, services: ['tv', 'mlb-network'] },
  // A team's own stream: "Padres.TV", "CLEGuardians.TV", "BravesVision", "NBC Sports Phil +".
  { match: /\.TV$|Vision$|\bApp\b|\+\s*$/i, services: ['team-app'] },
  // Over-the-air stations: call signs ("WPIX", "KFMB 8.1 (CBS)", "WCIU-TV"), "WKYC 3", Gray Media.
  { match: /^[KW][A-Z]{2,3}\b|^Gray Media|^TV Azteca/i, services: ['antenna', 'tv'] },
  // Regional sports networks (and Canada's Sportsnet / TVA for the Blue Jays).
  {
    match: /FanDuel|^FDSN|^NESN|^YES$|^SNY$|^MASN|Marquee|NBC Sports|^CHSN|Chicago Sports|SportsNet LA|Space City|Rangers Sports|Root Sports|^Sportsnet|^TVA|Bally/i,
    services: ['tv'],
  },
];

export interface Classified {
  services: ServiceId[];
  exclusive: boolean;
  pass: boolean;
  known: boolean;
}

/** Unknown names fall back to "a TV provider", flagged so the UI can show the raw name. */
export function classify(name: string): Classified {
  const rule = BROADCASTER_RULES.find((r) => r.match.test(name.trim()));
  return rule
    ? { services: rule.services, exclusive: rule.exclusive ?? false, pass: rule.pass ?? false, known: true }
    : { services: ['tv'], exclusive: false, pass: false, known: false };
}
