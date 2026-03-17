// ── Status & Direction enums ────────────────────────────────────────────────

export type ExperimentStatus = "draft" | "running" | "paused" | "completed" | "error";
export type MetricDirection = "maximize" | "minimize";
export type RunWinner = "baseline" | "challenger" | "tie" | "error";
export type AuthType = "none" | "bearer" | "api_key" | "basic";
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

// ── Core entities ───────────────────────────────────────────────────────────

export interface Experiment {
  id: string;
  name: string;
  description: string;
  status: ExperimentStatus;
  metric_name: string;
  metric_direction: MetricDirection;
  optimization_target: string;
  baseline_content: string;
  current_best_metric: number | null;
  loop_interval_minutes: number;
  max_runs: number | null;
  dry_run: boolean;
  total_runs: number;
  created_at: string;
  updated_at: string;
}

export interface ApiEndpointConfig {
  url: string;
  method: HttpMethod;
  headers: Record<string, string>;
  body_template: string;
  response_metric_path: string;
  auth_type: AuthType;
  auth_value: string;
}

export interface ExperimentConfig {
  experiment_id: string;
  deploy_api: ApiEndpointConfig;
  measure_api: ApiEndpointConfig;
  ai_model: string;
  system_prompt: string;
  context_docs: string;
  temperature: number;
}

export interface Run {
  id: string;
  experiment_id: string;
  run_number: number;
  baseline_content: string;
  challenger_content: string;
  hypothesis: string;
  baseline_metric: number | null;
  challenger_metric: number | null;
  winner: RunWinner | null;
  learnings: string;
  cost_input_tokens: number;
  cost_output_tokens: number;
  started_at: string;
  completed_at: string | null;
  error: string | null;
}

export interface Learning {
  id: string;
  experiment_id: string;
  run_id: string | null;
  content: string;
  is_consolidated: boolean;
  created_at: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  config: Omit<Experiment, "id" | "status" | "current_best_metric" | "total_runs" | "created_at" | "updated_at"> & {
    experiment_config: Omit<ExperimentConfig, "experiment_id">;
  };
  created_at: string;
}

// ── WebSocket messages ──────────────────────────────────────────────────────

export type WsMessageType =
  | "run_started"
  | "run_progress"
  | "run_completed"
  | "experiment_updated"
  | "error";

export interface WsMessage {
  type: WsMessageType;
  experiment_id: string;
  data: unknown;
}

// ── API request/response helpers ────────────────────────────────────────────

export interface CreateExperimentRequest {
  name: string;
  description: string;
  metric_name: string;
  metric_direction: MetricDirection;
  optimization_target: string;
  baseline_content: string;
  loop_interval_minutes: number;
  max_runs: number | null;
  dry_run: boolean;
  config: Omit<ExperimentConfig, "experiment_id">;
}
