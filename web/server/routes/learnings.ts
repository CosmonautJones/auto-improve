import { Hono } from "hono";
import { db } from "../db.js";
import type { Learning } from "../types.js";

const app = new Hono();

// List learnings for an experiment
app.get("/:experimentId", (c) => {
  const { experimentId } = c.req.param();
  const search = c.req.query("search") || "";
  const consolidated = c.req.query("consolidated");

  let query = "SELECT * FROM learnings WHERE experiment_id = ?";
  const params: (string | number)[] = [experimentId];

  if (search) {
    query += " AND content LIKE ?";
    params.push(`%${search}%`);
  }

  if (consolidated !== undefined) {
    query += " AND is_consolidated = ?";
    params.push(consolidated === "true" ? 1 : 0);
  }

  query += " ORDER BY created_at DESC";

  const rows = db.query(query).all(...params) as Learning[];
  return c.json(rows);
});

// Delete a learning
app.delete("/:id", (c) => {
  const { id } = c.req.param();
  db.query("DELETE FROM learnings WHERE id = ?").run(id);
  return c.json({ ok: true });
});

export { app as learningsRoutes };
