# Auto Research Dashboard

An autonomous optimization loop GUI. Inspired by [Karpathy's autoresearch](https://github.com/karpathy/autoresearch) — but generalized beyond ML to **anything you can measure**: email copy, landing pages, ad creatives, prompts, documentation, and more.

The AI generates variations of your content, deploys them, measures results, keeps what works, learns from what doesn't, and repeats. One tool, many experiments, compounding insights.

## Quick Start

```bash
cd web
bun install
bun run dev
```

Open **http://localhost:5175** in your browser.

> **Requirements:** [Bun](https://bun.sh) runtime and an `ANTHROPIC_API_KEY` environment variable for live runs. Dry run mode works without an API key.

## How It Works

The core loop runs autonomously on a timer:

```
┌─────────────────────────────────────────────────────┐
│  1. Load experiment + learnings + recent run history │
│  2. Claude generates a CHALLENGER variant            │
│     (with a hypothesis about what will work better)  │
│  3. Deploy baseline & challenger via your API        │
│  4. Measure both via your metric API                 │
│  5. Compare → determine winner                       │
│  6. If challenger wins → it becomes the new baseline │
│  7. Claude extracts a learning from the result       │
│  8. Repeat on timer (e.g., every 15-60 minutes)     │
└─────────────────────────────────────────────────────┘
```

Every 10 runs, accumulated learnings are consolidated into a summary so the AI's context stays focused and doesn't overflow.

## Walkthrough: Your First Experiment

### Step 1: Pick a Template (or start from scratch)

Click **Templates** in the sidebar. You'll see pre-configured experiments organized by category:

- **AI Coding Tools** — CLAUDE.md Optimizer, System Prompt Tuner, Code Review Prompt, etc.
- **Email** — Cold Email Optimization, Newsletter Subject Lines
- **Marketing** — Landing Page CRO, Ad Copy Testing
- **Meta** — Prompt Engineering Bench (optimize any prompt)

Click any template to pre-fill the wizard with sensible defaults.

### Step 2: Walk Through the Wizard

The wizard has 5 steps:

| Step | What you configure | Example |
|------|-------------------|---------|
| **Goal** | Name, metric name, direction (maximize/minimize), optimization target | "Maximize reply_rate for cold emails" |
| **Measure** | API endpoint that returns your metric | `GET /api/analytics?metric=reply_rate` → `data.reply_rate` |
| **Deploy** | API endpoint to push content variants live | `POST /api/emails` with `{"body": "{{content}}"}` |
| **AI** | Model, temperature, system prompt, context docs | Claude Sonnet 4.6, temp 0.8, "You are an expert copywriter..." |
| **Baseline** | Starting content, loop interval, max runs, dry run toggle | Your current best email copy, run every 60 min, 50 max runs |

> **Tip:** Start with **Dry Run** enabled. It simulates metrics with random values so you can see the full loop in action without connecting real APIs. The AI still generates real challenger variants and learnings — only the measurement is faked.

### Step 3: Start the Experiment

After creating, you'll land on the experiment detail page showing:
- **Status banner** — tells you what's happening and what to do next
- **Controls** — Start, Pause, Resume, Run Now, Delete

Click **Start**. The first run kicks off immediately:
1. Claude reads your baseline + optimization target
2. It generates a challenger variant with a hypothesis
3. Metrics are measured (or simulated in dry run)
4. A winner is determined
5. A learning is extracted

### Step 4: Watch It Run

The detail page updates in real-time via WebSocket:
- **Metric Chart** — line chart showing baseline vs challenger performance over time
  - Green dots = challenger won, Red = baseline won, Gray = tie
- **Current Best** — your highest-performing metric value and win rate
- **Run History** — expandable rows showing each run's hypothesis, metrics, content diff, and learning
- **Learnings Panel** — searchable list of accumulated insights that get fed back into the AI

### Step 5: Export Results

Click **Export** to download all runs and learnings as JSON or CSV. Useful for analysis or sharing results.

## Architecture

```
Browser (React)  ←WebSocket→  Hono Server (Bun)  →  Claude API
   :5175                          :3457           →  Deploy/Measure APIs
```

| Layer | Tech |
|-------|------|
| Runtime | Bun |
| Backend | Hono |
| Frontend | React 19 + Vite + Tailwind CSS v4 |
| State | Zustand |
| Database | SQLite at `~/.auto-research/data.db` |
| AI | `@anthropic-ai/sdk` (Claude) |
| Charts | Recharts |
| Real-time | Bun native WebSocket |

### Key Design Decisions

- **SQLite over JSON files** — experiments accumulate thousands of runs; need proper querying/indexing
- **DB at `~/.auto-research/data.db`** — survives project moves, shared across instances
- **Scheduler restores on boot** — queries `status='running'` experiments and restarts their timers
- **Concurrency guard** — prevents overlapping runs for the same experiment
- **Learnings capped at 50 in prompt** — prevents context overflow; consolidator compresses every 10 runs
- **Content-agnostic** — stores strings; could be email copy, HTML, JSON config, a prompt — the system doesn't care

## Project Structure

```
web/
  dev.ts                          # Unified dev server (backend + Vite)
  server/
    index.ts                      # Hono app + Bun.serve + WebSocket
    db.ts                         # SQLite init + WAL mode
    schema.ts                     # Table definitions
    types.ts                      # Shared TypeScript types
    seed-templates.ts             # Pre-built experiment templates
    routes/
      experiments.ts              # CRUD + start/pause/resume/run-now/export
      runs.ts                     # Run history queries
      learnings.ts                # Learnings CRUD + search
      templates.ts                # Template endpoints
    services/
      runner.ts                   # Single run orchestrator (THE CORE)
      scheduler.ts                # Timer management + boot restore
      claude.ts                   # Challenger generation + learnings
      http-client.ts              # Generic HTTP with {{content}} interpolation
      learnings-consolidator.ts   # Periodic summarization
      cost-tracker.ts             # Token usage + cost calculation
      notifier.ts                 # Webhook notifications
  src/
    App.tsx                       # Layout + routing
    store.ts                      # Zustand store
    api.ts                        # REST client
    ws.ts                         # WebSocket client + auto-reconnect
    components/
      Dashboard.tsx               # Experiment cards grid
      ExperimentCard.tsx           # Card with sparkline
      ExperimentDetail.tsx         # Full experiment view
      MetricChart.tsx              # Recharts line chart
      RunHistoryTable.tsx          # Expandable run history
      ContentDiff.tsx              # Side-by-side comparison
      LearningsPanel.tsx           # Searchable learnings
      ExperimentControls.tsx       # Start/pause/resume/run now
      NewExperimentWizard.tsx      # Multi-step form
      ApiConfigForm.tsx            # Reusable API endpoint form
      TemplateLibrary.tsx          # Pre-built templates
      CostSummary.tsx              # Token usage + cost
      ExportMenu.tsx               # JSON/CSV export
      wizard/                      # Wizard step components
```

## Going Live (Connecting Real APIs)

When you're ready to move beyond dry run:

1. **Uncheck "Dry Run"** in the experiment settings
2. **Configure the Measure API** — point it at your analytics endpoint. Set the response metric path (e.g., `data.metrics.reply_rate`) so the system knows where to find the number in the JSON response
3. **Configure the Deploy API** — point it at the endpoint that updates your live content. Use `{{content}}` in the body template as a placeholder
4. **Set auth** — Bearer token, API key, or Basic auth as needed
5. **Start** — the loop now deploys real content and measures real metrics

## Templates Included

| Template | Category | Metric | What it optimizes |
|----------|----------|--------|-------------------|
| CLAUDE.md Optimizer | AI Coding Tools | task_completion_score | Project instruction files for AI coding assistants |
| System Prompt Tuner | AI Coding Tools | correctness_score | Custom instructions for Cursor/Claude Code |
| Code Review Prompt | AI Coding Tools | review_quality_score | AI code review prompts (signal vs noise) |
| PR Description Generator | AI Coding Tools | description_quality_score | Pull request description generation |
| Commit Message Style | AI Coding Tools | message_clarity_score | Commit message conventions |
| Cold Email Optimization | Email | reply_rate | Outreach email copy |
| Newsletter Subject Lines | Email | open_rate | Email subject lines |
| Landing Page CRO | Marketing | conversion_rate | Landing page headlines and copy |
| Ad Copy Testing | Advertising | ctr | Ad creatives across platforms |
| YouTube Title Optimizer | Content | thumbnail_ctr | Video titles |
| README Optimizer | Documentation | comprehension_score | Project documentation |
| API Documentation | Documentation | usability_score | API endpoint docs |
| Error Message Copy | Documentation | helpfulness_score | User-facing error messages |
| Onboarding Guide | Documentation | onboarding_score | Developer onboarding docs |
| Interview Question Design | Documentation | signal_score | Technical interview questions |
| Prompt Engineering Bench | Meta | judge_score | **Any prompt** (the universal optimizer) |
