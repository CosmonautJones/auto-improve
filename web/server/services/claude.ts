import Anthropic from "@anthropic-ai/sdk";
import type { Experiment, ExperimentConfig, Run, Learning } from "../types.js";

// Lazy singleton — returns null when no API key is set
let _client: Anthropic | null | undefined;
function getClient(): Anthropic | null {
  if (_client === undefined) {
    _client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;
  }
  return _client;
}

export function isClaudeAvailable(): boolean {
  return getClient() !== null;
}

export interface ChallengerResult {
  challenger_content: string;
  hypothesis: string;
  input_tokens: number;
  output_tokens: number;
}

export interface LearningResult {
  learning: string;
  input_tokens: number;
  output_tokens: number;
}

/**
 * Generate a challenger variant using Claude.
 */
export async function generateChallenger(
  experiment: Experiment,
  config: ExperimentConfig,
  learnings: Learning[],
  recentRuns: Run[]
): Promise<ChallengerResult> {
  const learningsText = learnings.length > 0
    ? learnings.map((l, i) => `${i + 1}. ${l.content}`).join("\n")
    : "No learnings yet — this is the first run.";

  const recentRunsText = recentRuns.length > 0
    ? recentRuns.map((r) =>
        `Run #${r.run_number}: ${r.winner === "challenger" ? "✓ Challenger won" : r.winner === "baseline" ? "✗ Baseline won" : "— Tie"} | Baseline: ${r.baseline_metric} | Challenger: ${r.challenger_metric} | Hypothesis: ${r.hypothesis}`
      ).join("\n")
    : "No previous runs.";

  const systemPrompt = `You are an optimization expert. Your job is to create improved variations of content to ${experiment.metric_direction} the metric "${experiment.metric_name}".

${config.system_prompt ? `Additional context:\n${config.system_prompt}\n` : ""}
${config.context_docs ? `Reference documents:\n${config.context_docs}\n` : ""}

IMPORTANT: You must respond with ONLY valid JSON in this exact format:
{
  "challenger_content": "your improved version here",
  "hypothesis": "brief explanation of what you changed and why"
}`;

  const userPrompt = `Optimization target: ${experiment.optimization_target}
Metric: ${experiment.metric_name} (${experiment.metric_direction})
Current best metric: ${experiment.current_best_metric ?? "N/A"}

=== CURRENT BASELINE ===
${experiment.baseline_content}

=== ACCUMULATED LEARNINGS ===
${learningsText}

=== RECENT RUN HISTORY ===
${recentRunsText}

Generate an improved challenger variant. Be creative but data-driven — use the learnings to inform your changes.`;

  const client = getClient();
  if (!client) throw new Error("ANTHROPIC_API_KEY is not set — cannot call Claude");

  const response = await client.messages.create({
    model: config.ai_model,
    max_tokens: 4096,
    temperature: config.temperature,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");

  // Extract JSON from response (handle markdown code blocks)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Claude did not return valid JSON");
  }

  const parsed = JSON.parse(jsonMatch[0]) as {
    challenger_content: string;
    hypothesis: string;
  };

  return {
    challenger_content: parsed.challenger_content,
    hypothesis: parsed.hypothesis,
    input_tokens: response.usage.input_tokens,
    output_tokens: response.usage.output_tokens,
  };
}

/**
 * Generate a learning from a completed run.
 */
export async function generateLearning(
  experiment: Experiment,
  run: {
    baseline_content: string;
    challenger_content: string;
    hypothesis: string;
    baseline_metric: number | null;
    challenger_metric: number | null;
    winner: string;
  }
): Promise<LearningResult> {
  const client = getClient();
  if (!client) throw new Error("ANTHROPIC_API_KEY is not set — cannot call Claude");

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 256,
    temperature: 0.3,
    system: "You extract concise, actionable learnings from A/B test results. Respond with a single 1-2 sentence learning that can guide future optimization. Be specific about what worked or didn't work.",
    messages: [
      {
        role: "user",
        content: `Experiment: ${experiment.name}
Metric: ${experiment.metric_name} (${experiment.metric_direction})
Hypothesis: ${run.hypothesis}
Winner: ${run.winner}
Baseline metric: ${run.baseline_metric}
Challenger metric: ${run.challenger_metric}

Baseline content:
${run.baseline_content.slice(0, 500)}

Challenger content:
${run.challenger_content.slice(0, 500)}

What's the key learning?`,
      },
    ],
  });

  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");

  return {
    learning: text.trim(),
    input_tokens: response.usage.input_tokens,
    output_tokens: response.usage.output_tokens,
  };
}

/**
 * Consolidate multiple learnings into a summary.
 */
export async function consolidateLearnings(
  experiment: Experiment,
  learnings: Learning[]
): Promise<LearningResult> {
  const learningsText = learnings
    .map((l, i) => `${i + 1}. ${l.content}`)
    .join("\n");

  const client = getClient();
  if (!client) throw new Error("ANTHROPIC_API_KEY is not set — cannot call Claude");

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    temperature: 0.3,
    system: "You consolidate experiment learnings into a concise summary. Remove redundancies, combine related insights, and preserve the most actionable findings. Output a numbered list of consolidated learnings.",
    messages: [
      {
        role: "user",
        content: `Experiment: ${experiment.name}
Metric: ${experiment.metric_name} (${experiment.metric_direction})
Target: ${experiment.optimization_target}

Learnings to consolidate:
${learningsText}

Consolidate into the top insights (max 10):`,
      },
    ],
  });

  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");

  return {
    learning: text.trim(),
    input_tokens: response.usage.input_tokens,
    output_tokens: response.usage.output_tokens,
  };
}
