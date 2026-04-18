# Thor Poker Fish Ledger

A unified home-game poker ledger that combines two previously separate apps:

- **Live Play** (from *Thor-Poker-Ledger*) — create sessions on the fly, share a 6-character join code, approve buy-ins in real time, settle when the game ends.
- **Historical Ledger** (from *Poker-Fishes-Ledger*) — leaderboard, session history, AI screenshot import, alias-based player de-dup, debt minimization, PDF export.

When a Live session is closed, it is **automatically materialised** as a row in the historical ledger so the leaderboard, debts, and exports treat live and imported games uniformly.

## Features

| Mode | Capabilities |
|---|---|
| **Live Play** | User accounts (username/password), session creation with blinds, shareable join codes (`#join/<CODE>`), buy-in request → admin approve/reject, mid-session player list, final winnings entry, optimized settlement instructions |
| **Ledger** | Drop a screenshot / PDF / Excel of WhatsApp results → Gemini extracts player + amount; manual entry modal with balance check; per-player aliases; player merge; leaderboard; settlement plan that minimizes the number of payments; settlement undo / restore; full PDF export |
| **UX** | Toast notifications (no more `alert()`), empty-state CTAs, live-session badge on imported history, mobile-aware Three.js background that respects `prefers-reduced-motion`, sticky animated tab nav |

## Stack

- React 19 + TypeScript + Vite 6
- Tailwind v4 + Framer Motion + Three.js / R3F
- Express (dev server) + Vercel serverless (`api/index.ts`)
- PostgreSQL (Neon recommended)
- Google Gemini 2.5 Flash for screenshot extraction

## Run locally

```powershell
# 1. Install
npm install

# 2. Configure env
copy .env.example .env
# edit .env and set:
#   DATABASE_URL=postgres://...
#   GEMINI_API_KEY=...

# 3. Start (Vite + Express on port 3000)
npm run dev
```

The server creates / migrates all tables on first boot — no manual SQL step needed. The full schema is also in [database.sql](database.sql) for reference.

## Architecture

```
┌─────────── Browser (React 19) ───────────┐
│  App.tsx                                  │
│  ├── Dashboard / Sessions / Players /     │
│  │   Debts / Rules                        │
│  └── Live Play tab                        │
│      ├── LiveLobby / LiveLogin            │
│      ├── LiveSessionAdmin                 │
│      ├── LiveSessionPlayer                │
│      └── LiveSettlement                   │
└────────────────┬─────────────────────────┘
                 │ fetch /api/...
┌────────────────▼─────────────────────────┐
│  api/index.ts (Express / Vercel handler) │
│  ├── /api/players, /api/sessions, …      │
│  ├── /api/extract  (Gemini)              │
│  └── /api/live/*                          │
│       └── close session → bridge to       │
│           sessions + session_results      │
└────────────────┬─────────────────────────┘
                 │ pg
┌────────────────▼─────────────────────────┐
│  PostgreSQL                               │
│  Fishes:  players, sessions,             │
│           session_results, settlements,  │
│           player_aliases                  │
│  Live:    live_users, live_sessions,     │
│           live_session_players,          │
│           live_buy_ins                    │
│  Bridge:  sessions.source,               │
│           sessions.live_session_id        │
└──────────────────────────────────────────┘
```

## Deploy (Vercel)

`vercel.json` is already configured. Set `DATABASE_URL` and `GEMINI_API_KEY` in the Vercel project's environment variables and push.

## Roadmap (next)

- Unified app-wide auth (today the Fishes side is open; only Live requires login)
- Realtime via SSE in place of polling on Live screens
- Light theme toggle
- Player profile page with profit-over-time chart
- QR code on the admin invite screen
- Alias auto-suggest during AI import using Levenshtein distance

## Credit

Merged from:
- https://github.com/indrakumarreddy007/Poker-Fishes-Ledger
- https://github.com/indrakumarreddy007/Thor-Poker-Ledger
