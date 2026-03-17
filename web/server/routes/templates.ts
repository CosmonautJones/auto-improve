import { Hono } from "hono";
import { db } from "../db.js";
import type { Template } from "../types.js";

const app = new Hono();

// List all templates
app.get("/", (c) => {
  const rows = db.query("SELECT * FROM templates ORDER BY category, name").all() as Array<Record<string, unknown>>;
  return c.json(rows.map((r) => ({
    ...r,
    config: JSON.parse(r.config as string),
  })));
});

// Get single template
app.get("/:id", (c) => {
  const { id } = c.req.param();
  const row = db.query("SELECT * FROM templates WHERE id = ?").get(id) as Record<string, unknown> | null;
  if (!row) return c.json({ error: "Not found" }, 404);
  return c.json({ ...row, config: JSON.parse(row.config as string) });
});

// Create template
app.post("/", async (c) => {
  const body = await c.req.json<Omit<Template, "id" | "created_at">>();
  const id = crypto.randomUUID();
  db.query(
    "INSERT INTO templates (id, name, description, category, config) VALUES (?, ?, ?, ?, ?)"
  ).run(id, body.name, body.description, body.category, JSON.stringify(body.config));
  return c.json({ id }, 201);
});

// Delete template
app.delete("/:id", (c) => {
  const { id } = c.req.param();
  db.query("DELETE FROM templates WHERE id = ?").run(id);
  return c.json({ ok: true });
});

export { app as templatesRoutes };
