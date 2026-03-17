import { useState, useEffect } from "react";
import { useStore } from "../store.js";
import { useExperiment } from "../hooks/useExperiment.js";
import { MetricChart } from "./MetricChart.js";
import { RunHistoryTable } from "./RunHistoryTable.js";
import { LearningsPanel } from "./LearningsPanel.js";
import { ExperimentControls } from "./ExperimentControls.js";
import { CostSummary } from "./CostSummary.js";
import { ExportMenu } from "./ExportMenu.js";
import { EditSettingsPanel } from "./EditSettingsPanel.js";

const statusLabels: Record<string, { text: string; color: string; description: string }> = {
  draft: { text: "Draft", color: "bg-zinc-600", description: "Not started yet. Review settings and hit Start when ready." },
  running: { text: "Running", color: "bg-emerald-500", description: "The optimization loop is active. Runs execute automatically on the configured interval." },
  paused: { text: "Paused", color: "bg-amber-500", description: "Loop is paused. No new runs will execute until you resume." },
  completed: { text: "Completed", color: "bg-blue-500", description: "Reached the maximum number of runs." },
  error: { text: "Error", color: "bg-red-500", description: "The last run encountered an error. Check run history for details. You can resume to retry." },
};

function useCountdown(experiment: { status: string; loop_interval_minutes: number } | null, runs: { completed_at: string | null }[]) {
  const [remaining, setRemaining] = useState<string | null>(null);

  const lastCompletedAt = runs.find((r) => r.completed_at)?.completed_at ?? null;

  useEffect(() => {
    if (!experiment || experiment.status !== "running") {
      setRemaining(null);
      return;
    }

    if (!lastCompletedAt) {
      setRemaining(null);
      return;
    }

    const update = () => {
      const lastRunTime = new Date(lastCompletedAt).getTime();
      const nextRunTime = lastRunTime + experiment.loop_interval_minutes * 60 * 1000;
      const diff = nextRunTime - Date.now();

      if (diff <= 0) {
        setRemaining("any moment now");
        return;
      }

      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      if (mins > 0) {
        setRemaining(`~${mins}m ${secs}s`);
      } else {
        setRemaining(`~${secs}s`);
      }
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [experiment?.status, experiment?.loop_interval_minutes, lastCompletedAt]);

  return remaining;
}

export function ExperimentDetail() {
  const { selectedExperimentId, currentExperiment, currentConfig, runs, loading, setView } = useStore();
  const { reload } = useExperiment(selectedExperimentId);
  const [editing, setEditing] = useState(false);
  const countdown = useCountdown(currentExperiment, runs);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500">
        Loading experiment...
      </div>
    );
  }

  if (!currentExperiment) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500">
        Experiment not found
      </div>
    );
  }

  const exp = currentExperiment;
  const status = statusLabels[exp.status] || statusLabels.draft;
  const canEdit = exp.status === "draft" || exp.status === "paused" || exp.status === "error" || exp.status === "completed";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <button
            onClick={() => setView("dashboard")}
            className="text-sm text-zinc-500 hover:text-white transition-colors mb-2"
          >
            &larr; Back to Dashboard
          </button>
          <h2 className="text-2xl font-bold text-white">{exp.name}</h2>
          {exp.description && (
            <p className="text-sm text-zinc-400 mt-1">{exp.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2">
            <span className={`px-2 py-0.5 rounded-full text-xs text-white ${status.color}`}>
              {status.text}
            </span>
            <span className="text-xs text-zinc-500">{exp.metric_name} ({exp.metric_direction})</span>
            <span className="text-xs text-zinc-500">{exp.total_runs} run{exp.total_runs !== 1 ? "s" : ""}</span>
            <span className="text-xs text-zinc-500">{exp.dry_run ? "Dry run" : "Live"}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canEdit && (
            <button
              onClick={() => setEditing(!editing)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                editing
                  ? "bg-zinc-700 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700"
              }`}
            >
              {editing ? "Close Editor" : "Edit Settings"}
            </button>
          )}
          <ExportMenu experimentId={exp.id} />
          <ExperimentControls experiment={exp} onUpdate={reload} />
        </div>
      </div>

      {/* Edit settings panel */}
      {editing && (
        <EditSettingsPanel
          experiment={exp}
          config={currentConfig}
          onClose={() => setEditing(false)}
          onSaved={reload}
        />
      )}

      {/* Status message */}
      <div className={`rounded-lg px-4 py-3 text-sm border ${
        exp.status === "error" ? "bg-red-500/10 border-red-500/20 text-red-300" :
        exp.status === "draft" ? "bg-blue-500/10 border-blue-500/20 text-blue-300" :
        exp.status === "running" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" :
        "bg-zinc-800/50 border-zinc-700 text-zinc-400"
      }`}>
        {status.description}
        {exp.status === "draft" && exp.dry_run && (
          <span className="block text-xs mt-1 opacity-75">
            Dry run is enabled — metrics will be simulated. Turn it off in settings when you're ready to connect real APIs.
          </span>
        )}
        {exp.status === "running" && (
          <span className="block text-xs mt-1 opacity-75">
            {countdown
              ? `Next run in ${countdown}.`
              : `Runs every ${exp.loop_interval_minutes} minutes.`
            }
            {" "}Use "Run Now" to trigger one immediately.
          </span>
        )}
      </div>

      {/* Current best metric */}
      {exp.current_best_metric !== null && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-6">
          <div>
            <span className="text-xs text-zinc-500">Current Best</span>
            <p className="text-2xl font-bold text-white">{exp.current_best_metric.toFixed(2)}</p>
            <span className="text-xs text-zinc-500">{exp.metric_name}</span>
          </div>
          {exp.total_runs > 0 && (
            <div>
              <span className="text-xs text-zinc-500">Win Rate</span>
              <p className="text-lg font-semibold text-zinc-300">
                {runs.filter(r => r.winner === "challenger").length}/{runs.length} challengers won
              </p>
            </div>
          )}
        </div>
      )}

      {/* Metric chart */}
      {runs.length > 0 && <MetricChart />}

      {/* Cost summary */}
      <CostSummary experimentId={exp.id} />

      {/* Run history */}
      <RunHistoryTable />

      {/* Learnings */}
      <LearningsPanel experimentId={exp.id} />
    </div>
  );
}
