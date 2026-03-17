import type { Run, Experiment } from "../types.js";

/**
 * Send a webhook notification about a completed run.
 */
export async function notifyWebhook(
  webhookUrl: string,
  experiment: Experiment,
  run: Run
): Promise<void> {
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "run_completed",
        experiment: {
          id: experiment.id,
          name: experiment.name,
          metric_name: experiment.metric_name,
        },
        run: {
          run_number: run.run_number,
          winner: run.winner,
          baseline_metric: run.baseline_metric,
          challenger_metric: run.challenger_metric,
          hypothesis: run.hypothesis,
        },
      }),
    });
  } catch (e) {
    console.error("[notifier] Webhook failed:", e);
  }
}
