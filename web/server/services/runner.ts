import { db } from "../db.js";
import type { Experiment, ExperimentConfig, Run, Learning, ApiEndpointConfig } from "../types.js";
import { generateChallenger, generateLearning, isClaudeAvailable } from "./claude.js";
import type { ChallengerResult, LearningResult } from "./claude.js";
import { callApi, measureMetric } from "./http-client.js";
import { broadcastRunStarted, broadcastRunCompleted, broadcastExperimentUpdate, broadcastError, broadcastRunProgress } from "../ws.js";
import { triggerConsolidation } from "./learnings-consolidator.js";

// Concurrency guard — prevents overlapping runs for the same experiment
const executing = new Set<string>();

function rowToExperiment(row: Record<string, unknown>): Experiment {
  return { ...row, dry_run: Boolean(row.dry_run), current_best_metric: row.current_best_metric as number | null, max_runs: row.max_runs as number | null } as Experiment;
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

/**
 * Execute a single run for an experiment.
 */
export async function executeRun(experimentId: string): Promise<void> {
  if (executing.has(experimentId)) {
    console.log(`[runner] Experiment ${experimentId} already running, skipping`);
    return;
  }

  executing.add(experimentId);
  const runId = crypto.randomUUID();
  const startedAt = new Date().toISOString();

  try {
    // 1. Load experiment + config + learnings + recent runs
    const expRow = db.query("SELECT * FROM experiments WHERE id = ?").get(experimentId) as Record<string, unknown> | null;
    if (!expRow) throw new Error("Experiment not found");
    const experiment = rowToExperiment(expRow);

    if (experiment.status !== "running") {
      console.log(`[runner] Experiment ${experimentId} is ${experiment.status}, skipping`);
      return;
    }

    const configRow = db.query("SELECT * FROM experiment_configs WHERE experiment_id = ?").get(experimentId) as Record<string, unknown> | null;
    if (!configRow) throw new Error("Experiment config not found");
    const config = rowToConfig(configRow);

    const learnings = db.query(
      "SELECT * FROM learnings WHERE experiment_id = ? ORDER BY created_at DESC LIMIT 50"
    ).all(experimentId) as Learning[];

    const recentRuns = db.query(
      "SELECT * FROM runs WHERE experiment_id = ? AND completed_at IS NOT NULL ORDER BY run_number DESC LIMIT 5"
    ).all(experimentId) as Run[];

    const runNumber = experiment.total_runs + 1;

    // Check max runs
    if (experiment.max_runs && runNumber > experiment.max_runs) {
      db.query("UPDATE experiments SET status = 'completed', updated_at = ? WHERE id = ?")
        .run(new Date().toISOString(), experimentId);
      broadcastExperimentUpdate(experimentId, { ...experiment, status: "completed" });
      return;
    }

    broadcastRunStarted(experimentId, { run_id: runId, run_number: runNumber });

    // 2. Generate challenger via Claude (or synthetic if dry run without API key)
    broadcastRunProgress(experimentId, { step: "generating_challenger", run_id: runId });
    let challenger: ChallengerResult;
    if (experiment.dry_run && !isClaudeAvailable()) {
      challenger = generateSyntheticChallenger(experiment);
    } else {
      challenger = await generateChallenger(experiment, config, learnings, recentRuns);
    }
    let totalInputTokens = challenger.input_tokens;
    let totalOutputTokens = challenger.output_tokens;

    let baselineMetric: number | null = null;
    let challengerMetric: number | null = null;

    if (!experiment.dry_run) {
      // 3. Deploy baseline & challenger
      broadcastRunProgress(experimentId, { step: "deploying", run_id: runId });
      if (config.deploy_api.url) {
        await callApi(config.deploy_api, experiment.baseline_content);
        await callApi(config.deploy_api, challenger.challenger_content);
      }

      // 4. Measure metrics
      broadcastRunProgress(experimentId, { step: "measuring", run_id: runId });
      if (config.measure_api.url) {
        baselineMetric = await measureMetric(config.measure_api, experiment.baseline_content);
        challengerMetric = await measureMetric(config.measure_api, challenger.challenger_content);
      }
    } else {
      // Dry run: simulate metrics
      broadcastRunProgress(experimentId, { step: "simulating", run_id: runId });
      const base = experiment.current_best_metric ?? 50;
      baselineMetric = base + (Math.random() - 0.5) * 10;
      challengerMetric = base + (Math.random() - 0.3) * 12; // Slight bias toward improvement
    }

    // 5. Determine winner
    let winner: "baseline" | "challenger" | "tie" = "tie";
    if (baselineMetric !== null && challengerMetric !== null) {
      if (experiment.metric_direction === "maximize") {
        winner = challengerMetric > baselineMetric ? "challenger" : challengerMetric < baselineMetric ? "baseline" : "tie";
      } else {
        winner = challengerMetric < baselineMetric ? "challenger" : challengerMetric > baselineMetric ? "baseline" : "tie";
      }
    }

    // 6. Update baseline if challenger wins
    if (winner === "challenger" && challengerMetric !== null) {
      db.query("UPDATE experiments SET baseline_content = ?, current_best_metric = ?, updated_at = ? WHERE id = ?")
        .run(challenger.challenger_content, challengerMetric, new Date().toISOString(), experimentId);
    }

    // 7. Generate learning (or synthetic if dry run without API key)
    broadcastRunProgress(experimentId, { step: "generating_learning", run_id: runId });
    let learningResult: LearningResult;
    if (experiment.dry_run && !isClaudeAvailable()) {
      learningResult = generateSyntheticLearning(winner, baselineMetric, challengerMetric);
    } else {
      learningResult = await generateLearning(experiment, {
        baseline_content: experiment.baseline_content,
        challenger_content: challenger.challenger_content,
        hypothesis: challenger.hypothesis,
        baseline_metric: baselineMetric,
        challenger_metric: challengerMetric,
        winner,
      });
    }
    totalInputTokens += learningResult.input_tokens;
    totalOutputTokens += learningResult.output_tokens;

    // 8. Insert run record
    const completedAt = new Date().toISOString();
    db.query(`
      INSERT INTO runs (id, experiment_id, run_number, baseline_content, challenger_content, hypothesis, baseline_metric, challenger_metric, winner, learnings, cost_input_tokens, cost_output_tokens, started_at, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      runId, experimentId, runNumber, experiment.baseline_content,
      challenger.challenger_content, challenger.hypothesis,
      baselineMetric, challengerMetric, winner, learningResult.learning,
      totalInputTokens, totalOutputTokens, startedAt, completedAt
    );

    // 9. Insert learning record
    const learningId = crypto.randomUUID();
    db.query("INSERT INTO learnings (id, experiment_id, run_id, content) VALUES (?, ?, ?, ?)")
      .run(learningId, experimentId, runId, learningResult.learning);

    // 10. Update experiment total_runs
    db.query("UPDATE experiments SET total_runs = ?, updated_at = ? WHERE id = ?")
      .run(runNumber, new Date().toISOString(), experimentId);

    // Get updated experiment for broadcast
    const updatedExp = db.query("SELECT * FROM experiments WHERE id = ?").get(experimentId) as Record<string, unknown>;
    const run = db.query("SELECT * FROM runs WHERE id = ?").get(runId) as Run;

    broadcastRunCompleted(experimentId, run);
    broadcastExperimentUpdate(experimentId, rowToExperiment(updatedExp));

    // 11. Trigger consolidation every 10 runs
    if (runNumber % 10 === 0) {
      triggerConsolidation(experimentId).catch(console.error);
    }

    console.log(`[runner] Run #${runNumber} for "${experiment.name}" complete: ${winner} won (B:${baselineMetric?.toFixed(2)} C:${challengerMetric?.toFixed(2)})`);

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error(`[runner] Error in run for ${experimentId}:`, errorMsg);

    // Record the failed run
    db.query(`
      INSERT INTO runs (id, experiment_id, run_number, started_at, error, winner)
      VALUES (?, ?, (SELECT COALESCE(MAX(run_number), 0) + 1 FROM runs WHERE experiment_id = ?), ?, ?, 'error')
    `).run(runId, experimentId, experimentId, startedAt, errorMsg);

    // Update experiment status to error
    db.query("UPDATE experiments SET status = 'error', updated_at = ? WHERE id = ?")
      .run(new Date().toISOString(), experimentId);

    broadcastError(experimentId, { error: errorMsg, run_id: runId });
  } finally {
    executing.delete(experimentId);
  }
}

/**
 * Generate a synthetic challenger for dry run without API key.
 */
function generateSyntheticChallenger(experiment: Experiment): ChallengerResult {
  const variation = `[Synthetic variation ${Date.now().toString(36)}]`;
  return {
    challenger_content: `${experiment.baseline_content}\n\n${variation}`,
    hypothesis: "Synthetic challenger generated for dry run (no API key)",
    input_tokens: 0,
    output_tokens: 0,
  };
}

/**
 * Generate a synthetic learning for dry run without API key.
 */
function generateSyntheticLearning(
  winner: string,
  baselineMetric: number | null,
  challengerMetric: number | null
): LearningResult {
  const delta = baselineMetric != null && challengerMetric != null
    ? (challengerMetric - baselineMetric).toFixed(2)
    : "N/A";
  return {
    learning: `Synthetic learning: ${winner} won with a metric delta of ${delta}. (Dry run, no API key)`,
    input_tokens: 0,
    output_tokens: 0,
  };
}
