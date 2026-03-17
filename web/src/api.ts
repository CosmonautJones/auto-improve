import type {
  Experiment,
  ExperimentConfig,
  Run,
  Learning,
  Template,
  CreateExperimentRequest,
} from "./types.js";

const BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error: string }).error || res.statusText);
  }
  return res.json();
}

// ── Experiments ─────────────────────────────────────────────────────────────

export function listExperiments(): Promise<Experiment[]> {
  return request("/experiments");
}

export function getExperiment(id: string): Promise<{ experiment: Experiment; config: ExperimentConfig | null }> {
  return request(`/experiments/${id}`);
}

export function createExperiment(data: CreateExperimentRequest): Promise<Experiment> {
  return request("/experiments", { method: "POST", body: JSON.stringify(data) });
}

export function updateExperiment(id: string, data: Partial<Experiment & { config: Partial<ExperimentConfig> }>): Promise<Experiment> {
  return request(`/experiments/${id}`, { method: "PATCH", body: JSON.stringify(data) });
}

export function deleteExperiment(id: string): Promise<void> {
  return request(`/experiments/${id}`, { method: "DELETE" });
}

// ── Runs ────────────────────────────────────────────────────────────────────

export function listRuns(experimentId: string, limit = 50, offset = 0): Promise<{ runs: Run[]; total: number }> {
  return request(`/runs/${experimentId}?limit=${limit}&offset=${offset}`);
}

export function getRun(runId: string): Promise<Run> {
  return request(`/runs/detail/${runId}`);
}

// ── Learnings ───────────────────────────────────────────────────────────────

export function listLearnings(experimentId: string, search = ""): Promise<Learning[]> {
  const params = search ? `?search=${encodeURIComponent(search)}` : "";
  return request(`/learnings/${experimentId}${params}`);
}

// ── Templates ───────────────────────────────────────────────────────────────

export function listTemplates(): Promise<Template[]> {
  return request("/templates");
}

export function getTemplate(id: string): Promise<Template> {
  return request(`/templates/${id}`);
}
