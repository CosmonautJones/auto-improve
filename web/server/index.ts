import { Hono } from "hono";
import { cors } from "hono/cors";
import type { ServerWebSocket } from "bun";
import { experimentsRoutes } from "./routes/experiments.js";
import { runsRoutes } from "./routes/runs.js";
import { learningsRoutes } from "./routes/learnings.js";
import { templatesRoutes } from "./routes/templates.js";
import { addClient, removeClient } from "./ws.js";
import { restoreScheduler } from "./services/scheduler.js";
import { seedTemplates } from "./seed-templates.js";

const port = Number(process.env.PORT) || 3457;

const app = new Hono();

app.use("/api/*", cors());

// ── REST routes ─────────────────────────────────────────────────────────────
app.route("/api/experiments", experimentsRoutes);
app.route("/api/runs", runsRoutes);
app.route("/api/learnings", learningsRoutes);
app.route("/api/templates", templatesRoutes);

// Health check
app.get("/api/health", (c) => c.json({ ok: true }));

// ── Bun.serve with WebSocket upgrade ────────────────────────────────────────
let server: ReturnType<typeof Bun.serve>;
try {
  server = Bun.serve({
    port,
    fetch(req, server) {
      const url = new URL(req.url);

      // WebSocket upgrade for /ws
      if (url.pathname === "/ws") {
        const upgraded = server.upgrade(req);
        if (upgraded) return undefined;
        return new Response("WebSocket upgrade failed", { status: 400 });
      }

      // Hono handles the rest
      return app.fetch(req);
    },
    websocket: {
      open(ws: ServerWebSocket<unknown>) {
        addClient(ws);
      },
      message(_ws: ServerWebSocket<unknown>, _msg: string | Buffer) {
        // Browser-to-server messages not needed yet
      },
      close(ws: ServerWebSocket<unknown>) {
        removeClient(ws);
      },
    },
  });
} catch (err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes("EADDRINUSE") || msg.includes("address already in use")) {
    console.error(`\nError: Port ${port} is already in use.\n`);
    console.error(`A stale process may be holding the port. To fix:\n`);
    if (process.platform === "win32") {
      console.error(`  netstat -ano | findstr :${port}`);
      console.error(`  taskkill /PID <PID> /F\n`);
    } else {
      console.error(`  lsof -i :${port}`);
      console.error(`  kill -9 <PID>\n`);
    }
    process.exit(1);
  }
  throw err;
}

// Seed templates and restore running experiments on boot
seedTemplates();
restoreScheduler();

console.log(`Auto Research Dashboard API on http://localhost:${server.port}`);
console.log(`  WebSocket: ws://localhost:${server.port}/ws`);

if (process.env.NODE_ENV !== "production") {
  console.log("Dev mode: frontend at http://localhost:5175");
}
