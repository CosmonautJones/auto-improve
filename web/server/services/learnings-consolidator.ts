import { db } from "../db.js";
import { consolidateLearnings, isClaudeAvailable } from "./claude.js";
import type { Experiment, Learning } from "../types.js";

/**
 * Consolidate learnings for an experiment.
 * Called every 10 runs. Takes all non-consolidated learnings,
 * sends them to Claude for summarization, replaces them with
 * a single consolidated entry.
 */
export async function triggerConsolidation(experimentId: string): Promise<void> {
  console.log(`[consolidator] Consolidating learnings for ${experimentId}`);

  const expRow = db.query("SELECT * FROM experiments WHERE id = ?").get(experimentId) as Record<string, unknown> | null;
  if (!expRow) return;
  const experiment = {
    ...expRow,
    dry_run: Boolean(expRow.dry_run),
    current_best_metric: expRow.current_best_metric as number | null,
    max_runs: expRow.max_runs as number | null,
  } as Experiment;

  const learnings = db.query(
    "SELECT * FROM learnings WHERE experiment_id = ? AND is_consolidated = 0 ORDER BY created_at ASC"
  ).all(experimentId) as Learning[];

  if (learnings.length < 5) {
    console.log(`[consolidator] Only ${learnings.length} learnings, skipping`);
    return;
  }

  if (!isClaudeAvailable()) {
    console.log(`[consolidator] ANTHROPIC_API_KEY not set, skipping consolidation`);
    return;
  }

  try {
    const result = await consolidateLearnings(experiment, learnings);

    // Mark old learnings as consolidated
    const ids = learnings.map((l) => l.id);
    const placeholders = ids.map(() => "?").join(",");
    db.query(`UPDATE learnings SET is_consolidated = 1 WHERE id IN (${placeholders})`).run(...ids);

    // Insert consolidated learning
    const id = crypto.randomUUID();
    db.query("INSERT INTO learnings (id, experiment_id, content, is_consolidated) VALUES (?, ?, ?, 1)")
      .run(id, experimentId, result.learning);

    console.log(`[consolidator] Consolidated ${learnings.length} learnings into 1 summary`);
  } catch (error) {
    console.error(`[consolidator] Error:`, error);
  }
}
