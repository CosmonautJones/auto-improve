import { Hono } from "hono";
import { db } from "../db.js";
import type { Run } from "../types.js";

const app = new Hono();

// List runs for an experiment
app.get("/:experimentId", (c) => {
  const { experimentId } = c.req.param();
  const limit = Number(c.req.query("limit")) || 50;
  const offset = Number(c.req.query("offset")) || 0;

  const rows = db.query(
    "SELECT * FROM runs WHERE experiment_id = ? ORDER BY run_number DESC LIMIT ? OFFSET ?"
  ).all(experimentId, limit, offset) as Run[];

  const countRow = db.query(
    "SELECT COUNT(*) as count FROM runs WHERE experiment_id = ?"
  ).get(experimentId) as { count: number };

  return c.json({ runs: rows, total: countRow.count });
});

// Get a single run
app.get("/detail/:runId", (c) => {
  const { runId } = c.req.param();
  const row = db.query("SELECT * FROM runs WHERE id = ?").get(runId) as Run | null;
  if (!row) return c.json({ error: "Not found" }, 404);
  return c.json(row);
});

export { app as runsRoutes };
