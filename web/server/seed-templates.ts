import { db } from "./db.js";

const TEMPLATES = [
  {
    name: "Cold Email Optimization",
    description: "Optimize cold outreach email copy for higher reply rates. Works with Instantly, Lemlist, or any email API.",
    category: "Email",
    config: {
      name: "Cold Email Reply Rate",
      description: "Optimize cold email copy to maximize reply rate",
      metric_name: "reply_rate",
      metric_direction: "maximize",
      optimization_target: "Increase cold email reply rate by testing subject lines, opening hooks, personalization, and CTAs",
      baseline_content: "Hi {{first_name}},\n\nI noticed {{company}} is growing fast. We help companies like yours save 10+ hours per week on {{pain_point}}.\n\nWould you be open to a quick chat this week?\n\nBest,\n{{sender_name}}",
      loop_interval_minutes: 120,
      max_runs: 50,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"email_body": "{{content}}"}', response_metric_path: "", auth_type: "bearer" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.reply_rate", auth_type: "bearer" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an expert cold email copywriter. Focus on personalization, curiosity-driven subject lines, and clear value propositions. Keep emails under 100 words.",
        context_docs: "",
        temperature: 0.8,
      },
    },
  },
  {
    name: "Landing Page CRO",
    description: "Optimize landing page headline and copy for higher conversion rates.",
    category: "Marketing",
    config: {
      name: "Landing Page Conversion",
      description: "Optimize landing page copy to maximize conversion rate",
      metric_name: "conversion_rate",
      metric_direction: "maximize",
      optimization_target: "Increase landing page conversion rate by testing headlines, subheadlines, hero copy, and CTA text",
      baseline_content: "# Ship Faster, Ship Better\n\nThe AI-powered development platform that helps teams build production-ready software in half the time.\n\n[Start Free Trial]",
      loop_interval_minutes: 60,
      max_runs: 100,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "PUT" as const, headers: {}, body_template: '{"content": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.conversion_rate", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are a conversion rate optimization expert. Focus on clear value props, social proof, urgency, and benefit-driven copy.",
        context_docs: "",
        temperature: 0.7,
      },
    },
  },
  {
    name: "Ad Copy Testing",
    description: "Optimize ad copy for higher CTR across Google Ads, Meta, or other platforms.",
    category: "Advertising",
    config: {
      name: "Ad Copy CTR",
      description: "Optimize ad copy to maximize click-through rate",
      metric_name: "ctr",
      metric_direction: "maximize",
      optimization_target: "Increase ad click-through rate by testing headlines, descriptions, and calls to action",
      baseline_content: "Headline: Save 10 Hours Per Week\nDescription: AI-powered automation that handles the busywork so you can focus on what matters.\nCTA: Get Started Free",
      loop_interval_minutes: 180,
      max_runs: 30,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"ad_copy": "{{content}}"}', response_metric_path: "", auth_type: "bearer" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.ctr", auth_type: "bearer" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an expert at writing high-CTR ad copy. Focus on emotional triggers, specificity, and pattern interrupts.",
        context_docs: "",
        temperature: 0.8,
      },
    },
  },
  {
    name: "YouTube Title Optimizer",
    description: "Test YouTube video titles for maximum click-through rate.",
    category: "Content",
    config: {
      name: "YouTube Title CTR",
      description: "Optimize YouTube titles for higher CTR",
      metric_name: "thumbnail_ctr",
      metric_direction: "maximize",
      optimization_target: "Increase YouTube video click-through rate by testing title variations",
      baseline_content: "How I Built a $1M SaaS in 6 Months (Step by Step)",
      loop_interval_minutes: 30,
      max_runs: 20,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"title": "{{content}}"}', response_metric_path: "", auth_type: "bearer" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.ctr", auth_type: "bearer" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are a YouTube title optimization expert. Use curiosity gaps, numbers, power words, and emotional hooks. Keep titles under 60 characters.",
        context_docs: "",
        temperature: 0.9,
      },
    },
  },
  {
    name: "Newsletter Subject Lines",
    description: "Optimize email newsletter subject lines for maximum open rates.",
    category: "Email",
    config: {
      name: "Newsletter Open Rate",
      description: "Optimize newsletter subject lines to maximize open rate",
      metric_name: "open_rate",
      metric_direction: "maximize",
      optimization_target: "Increase newsletter open rate by testing subject line variations",
      baseline_content: "This week in AI: 5 tools you need to try",
      loop_interval_minutes: 60,
      max_runs: 30,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"subject": "{{content}}"}', response_metric_path: "", auth_type: "bearer" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.open_rate", auth_type: "bearer" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an email marketing expert specializing in subject lines. Use personalization, urgency, curiosity, and value-driven hooks. Keep subject lines under 50 characters.",
        context_docs: "",
        temperature: 0.8,
      },
    },
  },

  // ── AI Coding Tools ───────────────────────────────────────────────────────

  {
    name: "CLAUDE.md Optimizer",
    description: "Evolve your CLAUDE.md project instructions to maximize task completion rate, code quality, and first-pass correctness.",
    category: "AI Coding Tools",
    config: {
      name: "CLAUDE.md Optimization",
      description: "Optimize CLAUDE.md instructions for better AI coding performance",
      metric_name: "task_completion_score",
      metric_direction: "maximize",
      optimization_target: "Improve CLAUDE.md instructions so that Claude Code completes tasks correctly on the first attempt more often. Test different structures, specificity levels, example formats, and constraint phrasings. The ideal CLAUDE.md is concise but gives the AI enough context to avoid common mistakes in the codebase.",
      baseline_content: `# CLAUDE.md

## Project Overview
This is a TypeScript web application using React and Hono.

## Development Commands
\`\`\`bash
bun install && bun run dev   # Start dev server
bun run typecheck             # Type check
bun run test                  # Run tests
\`\`\`

## Architecture
- Frontend: React 19 + Vite + Tailwind CSS v4
- Backend: Hono on Bun
- Database: SQLite via bun:sqlite
- State: Zustand

## Conventions
- Use functional components with hooks
- Prefer named exports
- Keep files under 200 lines
- Write tests for new features`,
      loop_interval_minutes: 30,
      max_runs: 50,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"content": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.task_completion_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an expert at writing CLAUDE.md files — project instruction files that guide AI coding assistants. Your goal is to make the instructions maximally useful: clear architecture overview, precise conventions, common pitfalls to avoid, and just enough context that the AI doesn't make rookie mistakes. Be concise — every line should earn its place. Structure matters: use headers, bullet points, and code blocks. Avoid vague platitudes like 'write clean code' — be specific about what clean means in THIS project.",
        context_docs: "CLAUDE.md is loaded into context at the start of every Claude Code session. It should contain:\n- Project overview (what it is, tech stack)\n- Dev commands (install, dev, test, build)\n- Architecture (how pieces fit together)\n- Conventions (naming, file structure, patterns)\n- Common pitfalls (things the AI gets wrong repeatedly)\n- Testing approach\n\nKeep it under 100 lines. The AI has limited context — density beats length.",
        temperature: 0.7,
      },
    },
  },
  {
    name: "System Prompt Tuner",
    description: "Optimize custom system instructions for Cursor, Claude Code, or any AI coding tool to minimize errors and maximize first-pass correctness.",
    category: "AI Coding Tools",
    config: {
      name: "AI Coding System Prompt",
      description: "Optimize system prompts for AI coding assistants",
      metric_name: "correctness_score",
      metric_direction: "maximize",
      optimization_target: "Tune the system prompt so the AI coding assistant produces correct, idiomatic code on the first attempt. Test different instruction styles: explicit rules vs examples, positive vs negative framing, level of detail, ordering of instructions, and emphasis techniques.",
      baseline_content: `You are a senior software engineer helping me write code. Follow these rules:

1. Always use TypeScript with strict types — no \`any\`
2. Prefer functional patterns over classes
3. Keep functions small and focused (under 30 lines)
4. Use early returns to reduce nesting
5. Name things descriptively — a variable name should tell you what it holds
6. Write code that handles edge cases without being asked
7. When editing existing code, match the surrounding style exactly
8. If you're unsure about something, say so rather than guessing
9. Prefer composition over inheritance
10. Don't over-engineer — solve the problem asked, not a hypothetical future problem`,
      loop_interval_minutes: 30,
      max_runs: 40,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"system_prompt": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.correctness_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an expert at writing system prompts for AI coding assistants (Claude Code, Cursor, Copilot). Your goal is to craft instructions that make the AI produce correct, clean, idiomatic code on the first try. Focus on: precision of instructions, useful constraints, common failure modes to prevent, and the right balance between freedom and guardrails. The best system prompts are specific without being rigid.",
        context_docs: "System prompts for coding assistants work best when they:\n- Lead with identity/role framing\n- Include concrete examples of good vs bad patterns\n- Call out the TOP 5 most common mistakes explicitly\n- Use positive framing ('do X') more than negative ('don't do Y')\n- Are ordered by importance (most critical rules first)\n- Stay under 500 words — beyond that, the AI starts ignoring instructions",
        temperature: 0.7,
      },
    },
  },
  {
    name: "Code Review Prompt",
    description: "Optimize the prompt given to an AI code reviewer to catch more real bugs while minimizing false positives and nitpicks.",
    category: "AI Coding Tools",
    config: {
      name: "Code Review Prompt Quality",
      description: "Optimize AI code review prompts for higher signal-to-noise ratio",
      metric_name: "review_quality_score",
      metric_direction: "maximize",
      optimization_target: "Improve the AI code review prompt so it catches real bugs, security issues, and logic errors while producing fewer false positives, style nitpicks, and obvious suggestions. The best reviews are concise, actionable, and focus on things the author actually missed.",
      baseline_content: `Review this pull request diff. Focus on:

## Critical (must fix)
- Security vulnerabilities (injection, auth bypass, data exposure)
- Data loss or corruption risks
- Race conditions and concurrency bugs
- Breaking changes to public APIs

## Important (should fix)
- Logic errors and off-by-one mistakes
- Missing error handling at system boundaries
- Performance issues (N+1 queries, unbounded loops, memory leaks)
- Missing input validation on user-facing endpoints

## Style (skip unless egregious)
- Don't nitpick formatting — that's what linters are for
- Don't suggest renaming variables unless genuinely confusing
- Don't add comments to self-documenting code

## Output format
For each finding:
- File and line number
- Severity (critical/important)
- What's wrong (1 sentence)
- How to fix (1 sentence or code snippet)

If the code looks good, say so briefly. Don't manufacture issues.`,
      loop_interval_minutes: 30,
      max_runs: 40,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"prompt": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.review_quality_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an expert at designing AI code review prompts. The best review prompts produce high signal-to-noise output: they catch real bugs and security issues while skipping style nitpicks and obvious non-issues. Focus on: clear severity tiers, specific categories of bugs to look for, explicit instructions about what NOT to flag, and a structured output format that makes reviews scannable.",
        context_docs: "Common failure modes of AI code reviews:\n- Flagging style issues that a linter handles\n- Suggesting obvious error handling the author intentionally omitted\n- Missing actual logic bugs while focusing on cosmetics\n- Producing walls of text instead of actionable findings\n- Not distinguishing severity levels\n- Suggesting over-engineering\n\nThe ideal review has 0-3 findings, each one genuinely useful.",
        temperature: 0.6,
      },
    },
  },
  {
    name: "PR Description Generator",
    description: "Tune a prompt that generates pull request descriptions. Measure for completeness, clarity, and reviewer usefulness.",
    category: "AI Coding Tools",
    config: {
      name: "PR Description Quality",
      description: "Optimize prompts that generate PR descriptions from diffs",
      metric_name: "description_quality_score",
      metric_direction: "maximize",
      optimization_target: "Improve the PR description generation prompt so it produces descriptions that help reviewers understand WHAT changed, WHY it changed, and HOW to test it — without being verbose or restating the diff.",
      baseline_content: `Generate a pull request description from the provided git diff. Follow this structure:

## Summary
1-3 bullet points explaining what this PR does and why. Lead with the user-facing impact, not implementation details.

## Changes
- Group related changes together
- Explain non-obvious decisions
- Call out anything risky or that needs careful review

## Test Plan
- How to verify this works
- Edge cases to check
- Any manual testing steps

## Notes for Reviewers
- Areas where you'd especially like feedback
- Known limitations or follow-up work

Keep it concise. The diff shows WHAT changed — the description should explain WHY.`,
      loop_interval_minutes: 30,
      max_runs: 30,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"prompt": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.description_quality_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an expert at writing prompts that generate high-quality pull request descriptions. The best PR descriptions are concise, explain the 'why' not just the 'what', include a test plan, and help reviewers focus their attention on the parts that matter most.",
        context_docs: "",
        temperature: 0.7,
      },
    },
  },
  {
    name: "Commit Message Style",
    description: "Test different commit message conventions and formats for clarity, searchability, and usefulness in git log.",
    category: "AI Coding Tools",
    config: {
      name: "Commit Message Quality",
      description: "Optimize commit message generation for clarity and usefulness",
      metric_name: "message_clarity_score",
      metric_direction: "maximize",
      optimization_target: "Improve the commit message generation prompt so it produces messages that are clear in git log, explain WHY a change was made (not just what), and follow a consistent convention. Test conventional commits vs freeform, subject-only vs subject+body, imperative vs past tense, etc.",
      baseline_content: `Generate a commit message for the staged changes. Rules:

Format: <type>(<scope>): <subject>

Types: feat, fix, refactor, test, docs, chore, perf, style
Scope: the area of code affected (optional)
Subject: imperative mood, lowercase, no period, under 50 chars

Body (if needed):
- Explain WHY, not WHAT (the diff shows what)
- Wrap at 72 characters
- Separate from subject with blank line

Examples:
- feat(auth): add OAuth2 PKCE flow for mobile clients
- fix(api): prevent race condition in concurrent batch updates
- refactor(db): extract query builder to reduce duplication`,
      loop_interval_minutes: 30,
      max_runs: 30,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"prompt": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.message_clarity_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an expert at writing commit message generation prompts. The best commit messages are scannable in git log, explain the motivation behind changes, and follow a consistent convention that works for the team.",
        context_docs: "",
        temperature: 0.6,
      },
    },
  },

  // ── Documentation & Content ───────────────────────────────────────────────

  {
    name: "README Optimizer",
    description: "Optimize project README files for developer comprehension, onboarding speed, and clarity.",
    category: "Documentation",
    config: {
      name: "README Quality",
      description: "Optimize README for developer comprehension and onboarding",
      metric_name: "comprehension_score",
      metric_direction: "maximize",
      optimization_target: "Improve the README so a new developer can understand what the project does, get it running locally, and make their first contribution with minimal friction. Test different structures, level of detail, and use of diagrams/examples.",
      baseline_content: `# My Project

A web application for managing experiments.

## Quick Start

\`\`\`bash
bun install
bun run dev
\`\`\`

Open http://localhost:5175

## Tech Stack
- React, Hono, SQLite, Bun

## Contributing
1. Fork the repo
2. Create a branch
3. Make changes
4. Submit a PR`,
      loop_interval_minutes: 60,
      max_runs: 30,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"content": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.comprehension_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are a technical writing expert specializing in developer documentation. The best READMEs answer: What is this? Why should I care? How do I run it? How does it work? How do I contribute? — in that order, concisely.",
        context_docs: "",
        temperature: 0.7,
      },
    },
  },
  {
    name: "API Documentation",
    description: "Optimize API endpoint documentation for developer comprehension and reduced support questions.",
    category: "Documentation",
    config: {
      name: "API Docs Clarity",
      description: "Optimize API docs for developer usability",
      metric_name: "usability_score",
      metric_direction: "maximize",
      optimization_target: "Improve API documentation so developers can integrate successfully without asking support questions. Test different example formats, error documentation styles, and levels of detail.",
      baseline_content: `## POST /api/experiments

Create a new experiment.

**Request Body:**
\`\`\`json
{
  "name": "string (required)",
  "description": "string",
  "metric_name": "string (required)",
  "metric_direction": "maximize | minimize",
  "baseline_content": "string (required)"
}
\`\`\`

**Response:** 201 Created
\`\`\`json
{
  "id": "uuid",
  "name": "My Experiment",
  "status": "draft",
  "created_at": "2025-01-01T00:00:00Z"
}
\`\`\`

**Errors:**
- 400: Invalid request body
- 500: Internal server error`,
      loop_interval_minutes: 60,
      max_runs: 30,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"content": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.usability_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an API documentation expert. The best API docs have: a clear description of what the endpoint does, a complete request example you can copy-paste, every possible response code with examples, and notes about common gotchas. Developers should be able to integrate without reading source code.",
        context_docs: "",
        temperature: 0.6,
      },
    },
  },
  {
    name: "Error Message Copy",
    description: "Optimize user-facing error messages for clarity, helpfulness, and reduced support tickets.",
    category: "Documentation",
    config: {
      name: "Error Message Clarity",
      description: "Optimize error messages for user comprehension and actionability",
      metric_name: "helpfulness_score",
      metric_direction: "maximize",
      optimization_target: "Improve error messages so users understand what went wrong and how to fix it without contacting support. Test different tones, levels of technical detail, and inclusion of next steps.",
      baseline_content: `Error Messages:

404 - Not Found:
"The experiment you're looking for doesn't exist. It may have been deleted."

400 - Validation Error:
"Invalid request: {field} is required."

401 - Unauthorized:
"You need to be logged in to do that."

500 - Server Error:
"Something went wrong on our end. Please try again in a moment."

Rate Limited:
"You've made too many requests. Please wait a minute and try again."`,
      loop_interval_minutes: 30,
      max_runs: 30,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"content": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.helpfulness_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are a UX writing expert specializing in error messages. The best error messages: tell the user what happened (not a code), explain why, tell them exactly what to do next, and use a tone that's helpful without being condescending. Never blame the user.",
        context_docs: "",
        temperature: 0.7,
      },
    },
  },
  {
    name: "Onboarding Guide",
    description: "Optimize developer onboarding documentation for faster ramp-up and fewer 'how do I...?' questions.",
    category: "Documentation",
    config: {
      name: "Onboarding Speed",
      description: "Optimize onboarding guides for faster developer ramp-up",
      metric_name: "onboarding_score",
      metric_direction: "maximize",
      optimization_target: "Improve the onboarding guide so a new team member can go from zero to productive (first meaningful PR) as fast as possible. Test different structures, levels of hand-holding, and what to include vs link to.",
      baseline_content: `# Developer Onboarding

Welcome! Here's how to get productive on this codebase.

## Day 1: Setup
1. Clone the repo
2. Run \`bun install && bun run dev\`
3. Open http://localhost:5175 — click around
4. Read CLAUDE.md for project conventions

## Day 1: Orientation
- Architecture: React frontend → Hono API → SQLite
- Key directories: \`src/components/\` (UI), \`server/routes/\` (API), \`server/services/\` (business logic)
- Data flows from API → Zustand store → React components

## Day 2: First Task
- Pick an issue labeled "good first issue"
- Follow the existing patterns in nearby files
- Run \`bun run typecheck && bun run test\` before committing

## Who to Ask
- Frontend questions: check components/ for examples first
- Backend questions: check routes/ and services/
- Still stuck? Ask in #engineering`,
      loop_interval_minutes: 60,
      max_runs: 30,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"content": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.onboarding_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an expert at developer onboarding documentation. The best onboarding guides are structured as a timeline (day 1, day 2, week 1), focus on getting the new dev to a working local setup ASAP, explain architecture through the lens of 'where do I put things', and anticipate the top 10 questions every new dev asks.",
        context_docs: "",
        temperature: 0.7,
      },
    },
  },
  {
    name: "Interview Question Design",
    description: "Optimize technical interview questions for maximum signal — distinguishing strong candidates from weak ones.",
    category: "Documentation",
    config: {
      name: "Interview Signal Quality",
      description: "Optimize interview questions for high signal-to-noise candidate evaluation",
      metric_name: "signal_score",
      metric_direction: "maximize",
      optimization_target: "Improve technical interview questions so they reliably distinguish strong candidates from weak ones. Test different question styles: open-ended vs structured, system design vs coding, real-world scenarios vs algorithmic puzzles. The best questions reveal how a candidate thinks, not what they've memorized.",
      baseline_content: `# Senior Frontend Engineer — Technical Screen (45 min)

## Question 1: Real-World Debugging (15 min)
"A user reports that our dashboard loads slowly on their machine but works fine for others. Walk me through how you'd investigate this."

Follow-ups:
- What tools would you use?
- How would you distinguish client vs server issues?
- How would you prioritize fixes?

## Question 2: System Design (20 min)
"Design a real-time collaborative text editor (like Google Docs). Start with the data model and work outward."

Evaluate:
- Do they ask clarifying questions?
- Do they consider conflict resolution?
- Do they think about scale incrementally?

## Question 3: Code Review (10 min)
Show a React component with 3 subtle bugs. Ask them to review it as if it were a PR.`,
      loop_interval_minutes: 60,
      max_runs: 30,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"content": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.signal_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are an expert at designing technical interviews. The best interview questions: test real-world skills (not trivia), have a low floor and high ceiling (easy to start, hard to ace), reveal thinking process over memorized answers, and can be evaluated consistently across candidates.",
        context_docs: "",
        temperature: 0.7,
      },
    },
  },

  // ── Meta ───────────────────────────────────────────────────────────────────

  {
    name: "Prompt Engineering Bench",
    description: "The meta-template: optimize ANY prompt against an LLM-as-judge scorer. Paste your prompt, define what 'good' looks like, and let it evolve.",
    category: "Meta",
    config: {
      name: "Prompt Optimization",
      description: "Generic prompt optimization via LLM-as-judge evaluation",
      metric_name: "judge_score",
      metric_direction: "maximize",
      optimization_target: "Improve this prompt to score higher on the LLM-as-judge evaluation. The judge scores on: clarity of instructions, specificity, handling of edge cases, output format quality, and overall effectiveness at achieving the stated goal. This is a general-purpose prompt optimizer — paste any prompt as the baseline and define your scoring criteria in the system prompt.",
      baseline_content: `[PASTE YOUR PROMPT HERE]

Example — a summarization prompt:

Summarize the following text in 3 bullet points. Each bullet should:
- Capture a distinct key idea (no overlap)
- Be one sentence, under 20 words
- Use specific details from the text, not vague generalities

Text to summarize:
{{input}}`,
      loop_interval_minutes: 15,
      max_runs: 100,
      dry_run: true,
      experiment_config: {
        deploy_api: { url: "", method: "POST" as const, headers: {}, body_template: '{"prompt": "{{content}}"}', response_metric_path: "", auth_type: "none" as const, auth_value: "" },
        measure_api: { url: "", method: "GET" as const, headers: {}, body_template: "", response_metric_path: "data.judge_score", auth_type: "none" as const, auth_value: "" },
        ai_model: "claude-sonnet-4-6",
        system_prompt: "You are a prompt engineering expert. Your job is to iteratively improve prompts to make them more effective. Focus on: precision of instructions (eliminate ambiguity), structured output formatting, handling of edge cases, few-shot examples where helpful, and clear constraints. The best prompts are specific enough to get consistent results but flexible enough to handle varied inputs. Avoid verbosity — every word in a prompt should earn its place.",
        context_docs: "Prompt optimization principles:\n1. Be specific about the output format you want\n2. Show examples of good and bad output\n3. Front-load the most important instructions\n4. Use numbered steps for multi-step tasks\n5. Include explicit constraints (word count, format, tone)\n6. Tell the model what NOT to do when common mistakes exist\n7. Use role framing ('You are a...') to set context\n8. Test with adversarial inputs to find failure modes\n9. Iterate on the parts that fail, not the parts that work\n10. Shorter prompts that work > longer prompts that work slightly better",
        temperature: 0.8,
      },
    },
  },
];

export function seedTemplates() {
  // Get existing template names to avoid duplicates
  const existing = new Set(
    (db.query("SELECT name FROM templates").all() as { name: string }[]).map((r) => r.name)
  );

  const toInsert = TEMPLATES.filter((t) => !existing.has(t.name));
  if (toInsert.length === 0) return;

  console.log(`[seed] Seeding ${toInsert.length} new template(s)...`);
  const stmt = db.prepare("INSERT INTO templates (id, name, description, category, config) VALUES (?, ?, ?, ?, ?)");

  for (const t of toInsert) {
    stmt.run(crypto.randomUUID(), t.name, t.description, t.category, JSON.stringify(t.config));
  }

  console.log(`[seed] Done. Total templates: ${existing.size + toInsert.length}`);
}
