# ygg-mlb — Claude Code context

MLB games, and an answer to **"where do I watch ___ today?"** Follow teams and they come first;
set your TV market and services and every game says how you can watch it. Standings (division and
wild card), scores, R H E line scores, box scores, a Postseason page and MLB's YouTube highlights.
Public, no accounts: prefs in `localStorage`. Will live at `ygg-mlb.mikeobrien.io` (server 4003, web dev
5196; see `ygg-platform/ports.md`); not deployed. Scaffolded from ygg-nba (same architecture, same rules).

## Commands

```bash
npm run dev            # server (:4003, syncs from ESPN) + web (:5196, LAN-reachable)
npm run sync           # yesterday through a week out, boxes, standings, the next slate, highlights
npm run backfill -- 2026-03-20 2026-11-10   # a season (~230 days, then ~2,500 boxes: slow, polite)
npm run highlights     # YouTube sync + coverage report (highlights:report = no API calls)
npm run typecheck && npx vitest run
npm run build && WEB_DIST=apps/web/dist npm start   # production: one process serves API + SPA
```

First run: `cp .env.example .env`, `npm install`, `npm run backfill -- <opening day> [<last day>]`.

## How it works

- **Layout:** the app is a league on ygg-sports' shared app. `packages/shared` (teams, broadcasters,
  watch resolver, days, types, highlight matcher; TS source, no build); `apps/server/src/league.ts`
  (the ESPN feed and its hooks, the standings row, the highlight matcher, the league's own routes:
  `createSportsServer` does the store, sync, scheduler and API); `apps/web/src/league.tsx` (the
  `UiLeague`: words, watch rules, box columns, standings tables, About copy: `SportsApp` does the
  routes, data hooks and shared pages); `styles/theme.css`. Pages of its own live in `apps/web/src/pages`.
- **Teams:** MLB-style abbreviations (AZ, CWS, WSH, ATH) mapped from ESPN ids in `teams.ts`, with
  league, division and TV market (NY, LA, Chicago have two teams; real blackout maps are wider).
- **The day is the Eastern date.** The season is the calendar year; until March the season that
  counts is last year's (`seasonFor`), so the offseason shows last season's standings and results.
- **Where to watch** (`watch.ts`, `broadcasters.ts`, HAND-MAINTAINED): ESPN lists "MLB.TV" as a
  national broadcast on nearly every game: that's the out-of-market package (`PASS`, rule flag
  `pass`), applied only when the game is neither local nor a national exclusive. Exclusives: FOX,
  NBC/Peacock, Apple TV, Netflix, ABC; every postseason game (`POSTSEASON_EXCLUSIVE`). FS1, TBS/truTV,
  ESPN, MLB Network are national but not exclusive. Locals: RSNs, MLB-run team streams ("Padres.TV",
  "BravesVision"), over-the-air stations. Radio listings ("ERADM") are dropped by the shared ESPN reader. Unknown name
  on a game page → add a rule, with a test.
- **Standings:** ESPN `standings?level=3`, stored per day as JSON rows; ESPN's seed and clinch mark
  (z/y/x/e). Division view (GB from the leader) and Wild card view (three leaders, then the race,
  GB behind the third wild card, heavy rule after three).
- **Games:** R H E (`homeHits`, `homeErrors` …); innings 1–9 then extras; an X for an unneeded
  bottom 9th. Box: team stats keyed by group (`batting.hits`, `fielding.errors`) and player groups
  Batting / Pitching, columns in `apps/web/src/league.tsx` (`playerColumns`); substitutes indented under their spot.
- **Postseason** (`/postseason`, in the nav once the season has seasonType 3 games): series built
  from ESPN's notes ("ALDS - Game 1"), latest round first. In the offseason, Today shows last
  season's World Series and the next game day (the full sync saves ESPN's undated scoreboard,
  which in winter is the first spring-training slate).
- **Highlights:** "Tigers vs. White Sox Game Highlights (8/15/26) | MLB Highlights", plus "Full Game
  Highlights", "… Highlights from 3/29/26", "D-backs", postseason titles with the round in the middle,
  and "Game 1/2" for doubleheaders (the later game is Game 2). The pair is matched either way round.
  MLB's main channel posts a video for only about half the games (2026: 1,190 of 2,470); the rest
  are roundups ("Highlights from ALL GAMES on 4/8") that name no game. Quota handling as in ygg-nba.
- **Postseason** (`/postseason`): the shared bracket: AL/NL, the top two seeds skip the
  best-of-three Wild Card Series, then 5 and 7, the World Series. The offseason World Series
  panel on Today reads the same bracket.
- **Look:** the scorecard: tan page and cards (one color, set apart by borders), navy ink, stitch red, light by default; dark is a
  dark cold steel with blue highlights instead of red. The scorecard: Roboto Slab, Libre Franklin and typewriter figures, square corners, double rules like a printed card. The card
  layout is shared from ygg-sports (`ui/content.css`); `styles/theme.css` holds this league's fonts, corners, rules and colours.
  `styles/app.css` holds only the baseball-specific bits.
- Logos: `apps/web/public/logos/<ABBR>.webp` + `-dark.webp`, 192px, from ESPN's MLB logo CDN.

## Rules (carried over from ygg-nba)

- **ygg-sports** (`../ygg-sports`, linked as a folder) is the app: server (store, ESPN reader, sync,
  scheduler, API), web (data hooks, pages, components, layout, CSS), watch resolvers, highlights,
  prefs and themes. This repo holds only what is the league's: its data functions (`league.ts`,
  `packages/shared`), its own layouts and its theme. Anything two leagues would copy goes there;
  after changing it, typecheck and test every sports app.
- **ygg-ui for everything** (`../ygg-ui`, linked as a folder; `npx --no-install ygg-ui docs <Name>`,
  `npx --no-install ygg-ui check apps/web/src` must stay clean). If ygg-ui lacks a look, add it to
  ygg-ui; no override rules in app CSS that reach inside components.
- ESPN's public JSON only, all parsing in ygg-sports' `src/server/espn.ts`, with this league's hooks in `apps/server/src/league.ts`, polite (~250 ms apart, poll only
  while live). A finished game with its box is never rewritten.
- A first visit with no settings shows real content (games, or last season in winter); settings only personalize.
- Spacing generous but not airy; buttons in a row have gaps, never joined.
- No season player stats or player pages; per-game box lines only.
- **About page** (`/about`): shared copy in ygg-sports; only `about.sources` (in `league.tsx`) is this app's.
