import { Hono } from "hono";
import { db } from "../db.js";
import { startExperiment, stopExperiment, runNow } from "../services/scheduler.js";
import { getExperimentCost } from "../services/cost-tracker.js";
import type { CreateExperimentRequest, Experiment, ExperimentConfig, ApiEndpointConfig } from "../types.js";

const app = new Hono();

function generateId(): string {
  return crypto.randomUUID();
}

function rowToExperiment(row: Record<string, unknown>): Experiment {
  return {
    ...row,
    dry_run: Boolean(row.dry_run),
    current_best_metric: row.current_best_metric as number | null,
    max_runs: row.max_runs as number | null,
  } as Experiment;
}

function rowToConfig(row: Record<string, unknown>): ExperimentConfig {
  const parseApi = (prefix: string): ApiEndpointConfig => ({
    url: row[`${prefix}_url`] as string,
    method: row[`${prefix}_method`] as ApiEndpointConfig["method"],
    headers: JSON.parse((row[`${prefix}_headers`] as string) || "{}"),
    body_template: row[`${prefix}_body_template`] as string,
    response_metric_path: row[`${prefix}_response_metric_path`] as string,
    auth_type: row[`${prefix}_auth_type`] as ApiEndpointConfig["auth_type"],
    auth_value: row[`${prefix}_auth_value`] as string,
  });

  return {
    experiment_id: row.experiment_id as string,
    deploy_api: parseApi("deploy_api"),
    measure_api: parseApi("measure_api"),
    ai_model: row.ai_model as string,
    system_prompt: row.system_prompt as string,
    context_docs: row.context_docs as string,
    temperature: row.temperature as number,
  };
}

// List all experiments
app.get("/", (c) => {
  const rows = db.query("SELECT * FROM experiments ORDER BY updated_at DESC").all();
  return c.json(rows.map((r) => rowToExperiment(r as Record<string, unknown>)));
});

// Get single experiment with config
app.get("/:id", (c) => {
  const { id } = c.req.param();
  const row = db.query("SELECT * FROM experiments WHERE id = ?").get(id) as Record<string, unknown> | null;
  if (!row) return c.json({ error: "Not found" }, 404);

  const configRow = db.query("SELECT * FROM experiment_configs WHERE experiment_id = ?").get(id) as Record<string, unknown> | null;

  return c.json({
    experiment: rowToExperiment(row),
    config: configRow ? rowToConfig(configRow) : null,
  });
});

// Create experiment
app.post("/", async (c) => {
  const body = await c.req.json<CreateExperimentRequest>();
  const id = generateId();
  const now = new Date().toISOString();

  db.query(`
    INSERT INTO experiments (id, name, description, status, metric_name, metric_direction, optimization_target, baseline_content, loop_interval_minutes, max_runs, dry_run, created_at, updated_at)
    VALUES (?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, body.name, body.description || "", body.metric_name, body.metric_direction,
    body.optimization_target, body.baseline_content, body.loop_interval_minutes,
    body.max_runs, body.dry_run ? 1 : 0, now, now
  );

  const cfg = body.config;
  db.query(`
    INSERT INTO experiment_configs (experiment_id, deploy_api_url, deploy_api_method, deploy_api_headers, deploy_api_body_template, deploy_api_response_metric_path, deploy_api_auth_type, deploy_api_auth_value, measure_api_url, measure_api_method, measure_api_headers, measure_api_body_template, measure_api_response_metric_path, measure_api_auth_type, measure_api_auth_value, ai_model, system_prompt, context_docs, temperature)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    cfg.deploy_api.url, cfg.deploy_api.method, JSON.stringify(cfg.deploy_api.headers),
    cfg.deploy_api.body_template, cfg.deploy_api.response_metric_path,
    cfg.deploy_api.auth_type, cfg.deploy_api.auth_value,
    cfg.measure_api.url, cfg.measure_api.method, JSON.stringify(cfg.measure_api.headers),
    cfg.measure_api.body_template, cfg.measure_api.response_metric_path,
    cfg.measure_api.auth_type, cfg.measure_api.auth_value,
    cfg.ai_model, cfg.system_prompt, cfg.context_docs, cfg.temperature
  );

  const created = db.query("SELECT * FROM experiments WHERE id = ?").get(id) as Record<string, unknown>;
  return c.json(rowToExperiment(created), 201);
});

// Update experiment
app.patch("/:id", async (c) => {
  const { id } = c.req.param();
  const body = await c.req.json<Partial<Experiment & { config: Partial<ExperimentConfig> }>>();

  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  const allowedFields = ["name", "description", "status", "metric_name", "metric_direction",
    "optimization_target", "baseline_content", "current_best_metric", "loop_interval_minutes",
    "max_runs", "dry_run", "total_runs"];

  for (const field of allowedFields) {
    if (field in body) {
      fields.push(`${field} = ?`);
      let val = (body as Record<string, unknown>)[field];
      if (field === "dry_run") val = val ? 1 : 0;
      values.push(val as string | number | null);
    }
  }

  if (fields.length > 0) {
    fields.push("updated_at = ?");
    values.push(new Date().toISOString());
    values.push(id);
    db.query(`UPDATE experiments SET ${fields.join(", ")} WHERE id = ?`).run(...values);
  }

  if (body.config) {
    const cfg = body.config;
    const cfgFields: string[] = [];
    const cfgValues: (string | number | null)[] = [];

    const apiPrefixes = ["deploy_api", "measure_api"] as const;
    for (const prefix of apiPrefixes) {
      const api = cfg[prefix] as Partial<ApiEndpointConfig> | undefined;
      if (!api) continue;
      if (api.url !== undefined) { cfgFields.push(`${prefix}_url = ?`); cfgValues.push(api.url); }
      if (api.method !== undefined) { cfgFields.push(`${prefix}_method = ?`); cfgValues.push(api.method); }
      if (api.headers !== undefined) { cfgFields.push(`${prefix}_headers = ?`); cfgValues.push(JSON.stringify(api.headers)); }
      if (api.body_template !== undefined) { cfgFields.push(`${prefix}_body_template = ?`); cfgValues.push(api.body_template); }
      if (api.response_metric_path !== undefined) { cfgFields.push(`${prefix}_response_metric_path = ?`); cfgValues.push(api.response_metric_path); }
      if (api.auth_type !== undefined) { cfgFields.push(`${prefix}_auth_type = ?`); cfgValues.push(api.auth_type); }
      if (api.auth_value !== undefined) { cfgFields.push(`${prefix}_auth_value = ?`); cfgValues.push(api.auth_value); }
    }

    if (cfg.ai_model !== undefined) { cfgFields.push("ai_model = ?"); cfgValues.push(cfg.ai_model); }
    if (cfg.system_prompt !== undefined) { cfgFields.push("system_prompt = ?"); cfgValues.push(cfg.system_prompt); }
    if (cfg.context_docs !== undefined) { cfgFields.push("context_docs = ?"); cfgValues.push(cfg.context_docs); }
    if (cfg.temperature !== undefined) { cfgFields.push("temperature = ?"); cfgValues.push(cfg.temperature); }

    if (cfgFields.length > 0) {
      cfgValues.push(id);
      db.query(`UPDATE experiment_configs SET ${cfgFields.join(", ")} WHERE experiment_id = ?`).run(...cfgValues);
    }
  }

  const updated = db.query("SELECT * FROM experiments WHERE id = ?").get(id) as Record<string, unknown> | null;
  if (!updated) return c.json({ error: "Not found" }, 404);
  return c.json(rowToExperiment(updated));
});

// Start experiment
app.post("/:id/start", (c) => {
  const { id } = c.req.param();
  const row = db.query("SELECT * FROM experiments WHERE id = ?").get(id) as Record<string, unknown> | null;
  if (!row) return c.json({ error: "Not found" }, 404);

  db.query("UPDATE experiments SET status = 'running', updated_at = ? WHERE id = ?")
    .run(new Date().toISOString(), id);

  const experiment = rowToExperiment(row);
  startExperiment(id, experiment.loop_interval_minutes);

  return c.json({ ok: true, status: "running" });
});

// Pause experiment
app.post("/:id/pause", (c) => {
  const { id } = c.req.param();
  db.query("UPDATE experiments SET status = 'paused', updated_at = ? WHERE id = ?")
    .run(new Date().toISOString(), id);
  stopExperiment(id);
  return c.json({ ok: true, status: "paused" });
});

// Resume experiment
app.post("/:id/resume", (c) => {
  const { id } = c.req.param();
  const row = db.query("SELECT * FROM experiments WHERE id = ?").get(id) as Record<string, unknown> | null;
  if (!row) return c.json({ error: "Not found" }, 404);

  db.query("UPDATE experiments SET status = 'running', updated_at = ? WHERE id = ?")
    .run(new Date().toISOString(), id);

  const experiment = rowToExperiment(row);
  startExperiment(id, experiment.loop_interval_minutes);

  return c.json({ ok: true, status: "running" });
});

// Run now (single immediate run)
app.post("/:id/run-now", (c) => {
  const { id } = c.req.param();
  const row = db.query("SELECT * FROM experiments WHERE id = ?").get(id) as Record<string, unknown> | null;
  if (!row) return c.json({ error: "Not found" }, 404);

  runNow(id);
  return c.json({ ok: true });
});

// Get experiment cost
app.get("/:id/cost", (c) => {
  const { id } = c.req.param();
  return c.json(getExperimentCost(id));
});

// Export experiment data
app.get("/:id/export", (c) => {
  const { id } = c.req.param();
  const format = c.req.query("format") || "json";

  const experiment = db.query("SELECT * FROM experiments WHERE id = ?").get(id) as Record<string, unknown> | null;
  if (!experiment) return c.json({ error: "Not found" }, 404);

  const runs = db.query("SELECT * FROM runs WHERE experiment_id = ? ORDER BY run_number ASC").all(id);
  const learnings = db.query("SELECT * FROM learnings WHERE experiment_id = ? ORDER BY created_at ASC").all(id);

  if (format === "csv") {
    const headers = "run_number,winner,baseline_metric,challenger_metric,hypothesis,learnings\n";
    const rows = (runs as Array<Record<string, unknown>>).map((r) =>
      `${r.run_number},"${r.winner}",${r.baseline_metric},${r.challenger_metric},"${String(r.hypothesis).replace(/"/g, '""')}","${String(r.learnings).replace(/"/g, '""')}"`
    ).join("\n");
    return new Response(headers + rows, {
      headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="${id}-runs.csv"` },
    });
  }

  return c.json({ experiment, runs, learnings });
});

// Delete experiment
app.delete("/:id", (c) => {
  const { id } = c.req.param();
  stopExperiment(id);
  db.query("DELETE FROM experiments WHERE id = ?").run(id);
  return c.json({ ok: true });
});

export { app as experimentsRoutes };
