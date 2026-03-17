# CLAUDE.md

## What This Is

Auto Research Dashboard — a local GUI for running autonomous experiments in a tight loop (modify → deploy → measure → keep/discard → repeat). Inspired by Karpathy's autoresearch framework. One tool, many experiments (cold email, landing pages, ads, etc.), compounding learnings.

## Development Commands

```bash
# Dev server (Hono backend on :3457 + Vite HMR on :5175)
cd web && bun install && bun run dev

# Type checking
cd web && bun run typecheck

# Production build + serve
cd web && bun run build && bun run start
```

## Architecture

### Tech Stack
- Runtime: Bun
- Backend: Hono (port 3457)
- Frontend: React 19 + Vite (port 5175) + Tailwind CSS v4
- State: Zustand
- Database: SQLite via `bun:sqlite` at `~/.auto-research/data.db`
- AI: `@anthropic-ai/sdk`
- Charts: Recharts
- Real-time: Bun native WebSocket

### Data Flow

```
Browser (React) ←→ WebSocket ←→ Hono Server (Bun) → Claude API
     :5175              /ws            :3457        → Deploy/Measure APIs
```

### The Core Loop (services/runner.ts)

1. Load experiment + config + learnings + recent runs
2. Claude generates challenger + hypothesis
3. Deploy baseline & challenger (or simulate in dry run)
4. Measure metrics (or simulate in dry run)
5. Compare → determine winner
6. If challenger wins → update baseline
7. Claude generates learning
8. Broadcast via WebSocket
9. Every 10 runs → consolidate learnings

### Key Directories

- `web/server/` — Hono backend, SQLite, services
- `web/server/services/` — Core loop (runner, scheduler, claude, http-client)
- `web/src/` — React frontend
- `web/src/components/` — UI components
- `web/src/components/wizard/` — Multi-step experiment creation wizard
