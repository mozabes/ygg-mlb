/** The 30 teams. `abbr` is ours (MLB-style: AZ, CWS, WSH, ATH) and is what every table and URL
 *  uses; `espnId` is how the ESPN adapter maps its data onto it. `market` groups teams that share a
 *  TV market, which is what MLB.TV blackouts follow (simplified: one market per team; New York,
 *  Los Angeles, Chicago and the Bay Area have two). Real blackout maps are wider than this. */
export type League = 'AL' | 'NL';
export type Division = 'East' | 'Central' | 'West';

export interface Team {
  abbr: string;
  espnId: string;
  city: string;
  name: string;
  league: League;
  division: Division;
  market: string;
}

export const LEAGUES: readonly { id: League; name: string }[] = [
  { id: 'AL', name: 'American League' },
  { id: 'NL', name: 'National League' },
];
export const DIVISIONS: readonly Division[] = ['East', 'Central', 'West'];

export const TEAMS: readonly Team[] = [
  { abbr: 'AZ', espnId: '29', city: 'Arizona', name: 'Diamondbacks', league: 'NL', division: 'West', market: 'Phoenix' },
  { abbr: 'ATH', espnId: '11', city: 'Athletics', name: 'Athletics', league: 'AL', division: 'West', market: 'Sacramento' },
  { abbr: 'ATL', espnId: '15', city: 'Atlanta', name: 'Braves', league: 'NL', division: 'East', market: 'Atlanta' },
  { abbr: 'BAL', espnId: '1', city: 'Baltimore', name: 'Orioles', league: 'AL', division: 'East', market: 'Baltimore' },
  { abbr: 'BOS', espnId: '2', city: 'Boston', name: 'Red Sox', league: 'AL', division: 'East', market: 'Boston' },
  { abbr: 'CHC', espnId: '16', city: 'Chicago', name: 'Cubs', league: 'NL', division: 'Central', market: 'Chicago' },
  { abbr: 'CWS', espnId: '4', city: 'Chicago', name: 'White Sox', league: 'AL', division: 'Central', market: 'Chicago' },
  { abbr: 'CIN', espnId: '17', city: 'Cincinnati', name: 'Reds', league: 'NL', division: 'Central', market: 'Cincinnati' },
  { abbr: 'CLE', espnId: '5', city: 'Cleveland', name: 'Guardians', league: 'AL', division: 'Central', market: 'Cleveland' },
  { abbr: 'COL', espnId: '27', city: 'Colorado', name: 'Rockies', league: 'NL', division: 'West', market: 'Denver' },
  { abbr: 'DET', espnId: '6', city: 'Detroit', name: 'Tigers', league: 'AL', division: 'Central', market: 'Detroit' },
  { abbr: 'HOU', espnId: '18', city: 'Houston', name: 'Astros', league: 'AL', division: 'West', market: 'Houston' },
  { abbr: 'KC', espnId: '7', city: 'Kansas City', name: 'Royals', league: 'AL', division: 'Central', market: 'Kansas City' },
  { abbr: 'LAA', espnId: '3', city: 'Los Angeles', name: 'Angels', league: 'AL', division: 'West', market: 'Los Angeles' },
  { abbr: 'LAD', espnId: '19', city: 'Los Angeles', name: 'Dodgers', league: 'NL', division: 'West', market: 'Los Angeles' },
  { abbr: 'MIA', espnId: '28', city: 'Miami', name: 'Marlins', league: 'NL', division: 'East', market: 'Miami' },
  { abbr: 'MIL', espnId: '8', city: 'Milwaukee', name: 'Brewers', league: 'NL', division: 'Central', market: 'Milwaukee' },
  { abbr: 'MIN', espnId: '9', city: 'Minnesota', name: 'Twins', league: 'AL', division: 'Central', market: 'Minneapolis' },
  { abbr: 'NYM', espnId: '21', city: 'New York', name: 'Mets', league: 'NL', division: 'East', market: 'New York' },
  { abbr: 'NYY', espnId: '10', city: 'New York', name: 'Yankees', league: 'AL', division: 'East', market: 'New York' },
  { abbr: 'PHI', espnId: '22', city: 'Philadelphia', name: 'Phillies', league: 'NL', division: 'East', market: 'Philadelphia' },
  { abbr: 'PIT', espnId: '23', city: 'Pittsburgh', name: 'Pirates', league: 'NL', division: 'Central', market: 'Pittsburgh' },
  { abbr: 'SD', espnId: '25', city: 'San Diego', name: 'Padres', league: 'NL', division: 'West', market: 'San Diego' },
  { abbr: 'SF', espnId: '26', city: 'San Francisco', name: 'Giants', league: 'NL', division: 'West', market: 'San Francisco' },
  { abbr: 'SEA', espnId: '12', city: 'Seattle', name: 'Mariners', league: 'AL', division: 'West', market: 'Seattle' },
  { abbr: 'STL', espnId: '24', city: 'St. Louis', name: 'Cardinals', league: 'NL', division: 'Central', market: 'St. Louis' },
  { abbr: 'TB', espnId: '30', city: 'Tampa Bay', name: 'Rays', league: 'AL', division: 'East', market: 'Tampa' },
  { abbr: 'TEX', espnId: '13', city: 'Texas', name: 'Rangers', league: 'AL', division: 'West', market: 'Dallas' },
  { abbr: 'TOR', espnId: '14', city: 'Toronto', name: 'Blue Jays', league: 'AL', division: 'East', market: 'Toronto' },
  { abbr: 'WSH', espnId: '20', city: 'Washington', name: 'Nationals', league: 'NL', division: 'East', market: 'Washington' },
];

const byAbbr = new Map(TEAMS.map((t) => [t.abbr, t]));
const byEspn = new Map(TEAMS.map((t) => [t.espnId, t]));

export const team = (abbr: string): Team | undefined => byAbbr.get(abbr);
export const teamByEspnId = (id: string): Team | undefined => byEspn.get(id);

/** Every market, sorted, for the settings picker. */
export const MARKETS: readonly string[] = [...new Set(TEAMS.map((t) => t.market))].sort();

export const teamsInMarket = (market: string | null): string[] =>
  market ? TEAMS.filter((t) => t.market === market).map((t) => t.abbr) : [];
