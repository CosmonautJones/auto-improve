export const SCHEMA = `
CREATE TABLE IF NOT EXISTS experiments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  metric_name TEXT NOT NULL,
  metric_direction TEXT NOT NULL DEFAULT 'maximize',
  optimization_target TEXT NOT NULL DEFAULT '',
  baseline_content TEXT NOT NULL DEFAULT '',
  current_best_metric REAL,
  loop_interval_minutes INTEGER NOT NULL DEFAULT 60,
  max_runs INTEGER,
  dry_run INTEGER NOT NULL DEFAULT 1,
  total_runs INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS experiment_configs (
  experiment_id TEXT PRIMARY KEY REFERENCES experiments(id) ON DELETE CASCADE,
  deploy_api_url TEXT NOT NULL DEFAULT '',
  deploy_api_method TEXT NOT NULL DEFAULT 'POST',
  deploy_api_headers TEXT NOT NULL DEFAULT '{}',
  deploy_api_body_template TEXT NOT NULL DEFAULT '',
  deploy_api_response_metric_path TEXT NOT NULL DEFAULT '',
  deploy_api_auth_type TEXT NOT NULL DEFAULT 'none',
  deploy_api_auth_value TEXT NOT NULL DEFAULT '',
  measure_api_url TEXT NOT NULL DEFAULT '',
  measure_api_method TEXT NOT NULL DEFAULT 'GET',
  measure_api_headers TEXT NOT NULL DEFAULT '{}',
  measure_api_body_template TEXT NOT NULL DEFAULT '',
  measure_api_response_metric_path TEXT NOT NULL DEFAULT '',
  measure_api_auth_type TEXT NOT NULL DEFAULT 'none',
  measure_api_auth_value TEXT NOT NULL DEFAULT '',
  ai_model TEXT NOT NULL DEFAULT 'claude-sonnet-4-6',
  system_prompt TEXT NOT NULL DEFAULT '',
  context_docs TEXT NOT NULL DEFAULT '',
  temperature REAL NOT NULL DEFAULT 0.7
);

CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY,
  experiment_id TEXT NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
  run_number INTEGER NOT NULL,
  baseline_content TEXT NOT NULL DEFAULT '',
  challenger_content TEXT NOT NULL DEFAULT '',
  hypothesis TEXT NOT NULL DEFAULT '',
  baseline_metric REAL,
  challenger_metric REAL,
  winner TEXT,
  learnings TEXT NOT NULL DEFAULT '',
  cost_input_tokens INTEGER NOT NULL DEFAULT 0,
  cost_output_tokens INTEGER NOT NULL DEFAULT 0,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT,
  error TEXT
);

CREATE TABLE IF NOT EXISTS learnings (
  id TEXT PRIMARY KEY,
  experiment_id TEXT NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
  run_id TEXT REFERENCES runs(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  is_consolidated INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'general',
  config TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_runs_experiment ON runs(experiment_id, run_number DESC);
CREATE INDEX IF NOT EXISTS idx_learnings_experiment ON learnings(experiment_id, created_at DESC);
`;
