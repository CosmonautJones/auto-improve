import { db } from "../db.js";
import { executeRun } from "./runner.js";
import type { Experiment } from "../types.js";

// In-memory timer map
const timers = new Map<string, ReturnType<typeof setInterval>>();

/**
 * Start the experiment loop timer.
 */
export function startExperiment(experimentId: string, intervalMinutes: number) {
  // Clear any existing timer
  stopExperiment(experimentId);

  console.log(`[scheduler] Starting experiment ${experimentId} with ${intervalMinutes}min interval`);

  // Run immediately, then at interval
  executeRun(experimentId).catch(console.error);

  const timer = setInterval(() => {
    executeRun(experimentId).catch(console.error);
  }, intervalMinutes * 60 * 1000);

  timers.set(experimentId, timer);
}

/**
 * Stop the experiment loop timer.
 */
export function stopExperiment(experimentId: string) {
  const timer = timers.get(experimentId);
  if (timer) {
    clearInterval(timer);
    timers.delete(experimentId);
    console.log(`[scheduler] Stopped experiment ${experimentId}`);
  }
}

/**
 * Trigger a single immediate run (for "Run Now" button).
 */
export function runNow(experimentId: string) {
  executeRun(experimentId).catch(console.error);
}

/**
 * Restore running experiments on server boot.
 */
export function restoreScheduler() {
  const running = db.query(
    "SELECT * FROM experiments WHERE status = 'running'"
  ).all() as Array<Record<string, unknown>>;

  if (running.length === 0) return;

  console.log(`[scheduler] Restoring ${running.length} running experiment(s)`);

  for (const row of running) {
    const experiment = row as unknown as Experiment;
    startExperiment(experiment.id, experiment.loop_interval_minutes);
  }
}

/**
 * Check if an experiment has an active timer.
 */
export function isRunning(experimentId: string): boolean {
  return timers.has(experimentId);
}
