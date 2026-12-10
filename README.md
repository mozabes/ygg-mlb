# ygg-mlb

What's on today, and where you can watch it. Follow your teams, tell it your TV market and the
services you pay for, and every game resolves to "MLB.TV", "Apple TV", "blacked out, it's on
YES", and so on. Standings, results, R H E line scores, box scores and the postseason.

```bash
cp .env.example .env
npm install
npm run backfill -- 2026-03-20 2026-11-10   # this season so far
npm run dev                      # http://localhost:5196
```

See `CLAUDE.md` for the architecture and rules.
