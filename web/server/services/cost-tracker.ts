import { db } from "../db.js";

// Pricing per million tokens (as of 2025)
const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  "claude-opus-4-6": { input: 15.0, output: 75.0 },
  "claude-sonnet-4-6": { input: 3.0, output: 15.0 },
  "claude-haiku-4-5-20251001": { input: 0.80, output: 4.0 },
};

interface CostSummary {
  total_input_tokens: number;
  total_output_tokens: number;
  estimated_cost_usd: number;
}

/**
 * Calculate cost for a given number of tokens and model.
 */
export function calculateCost(model: string, inputTokens: number, outputTokens: number): number {
  const pricing = MODEL_PRICING[model] || MODEL_PRICING["claude-sonnet-4-6"];
  return (inputTokens / 1_000_000) * pricing.input + (outputTokens / 1_000_000) * pricing.output;
}

/**
 * Get total cost for an experiment.
 */
export function getExperimentCost(experimentId: string): CostSummary {
  const row = db.query(`
    SELECT
      COALESCE(SUM(cost_input_tokens), 0) as total_input_tokens,
      COALESCE(SUM(cost_output_tokens), 0) as total_output_tokens
    FROM runs WHERE experiment_id = ?
  `).get(experimentId) as { total_input_tokens: number; total_output_tokens: number };

  const configRow = db.query("SELECT ai_model FROM experiment_configs WHERE experiment_id = ?")
    .get(experimentId) as { ai_model: string } | null;

  const model = configRow?.ai_model || "claude-sonnet-4-6";

  return {
    ...row,
    estimated_cost_usd: calculateCost(model, row.total_input_tokens, row.total_output_tokens),
  };
}

/**
 * Get total cost across all experiments.
 */
export function getTotalCost(): CostSummary {
  const row = db.query(`
    SELECT
      COALESCE(SUM(cost_input_tokens), 0) as total_input_tokens,
      COALESCE(SUM(cost_output_tokens), 0) as total_output_tokens
    FROM runs
  `).get() as { total_input_tokens: number; total_output_tokens: number };

  // Use Sonnet pricing as default for aggregated costs
  return {
    ...row,
    estimated_cost_usd: calculateCost("claude-sonnet-4-6", row.total_input_tokens, row.total_output_tokens),
  };
}
