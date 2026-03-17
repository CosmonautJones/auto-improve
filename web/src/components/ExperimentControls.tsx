import { useState } from "react";
import * as api from "../api.js";
import type { Experiment } from "../types.js";
import { useStore } from "../store.js";

interface Props {
  experiment: Experiment;
  onUpdate: () => void;
}

export function ExperimentControls({ experiment, onUpdate }: Props) {
  const [busy, setBusy] = useState(false);
  const { setExperiments, experiments, setView, currentConfig } = useStore();

  const action = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      const list = await api.listExperiments();
      setExperiments(list);
      onUpdate();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const validateBeforeStart = (): boolean => {
    if (!experiment.dry_run) {
      if (!currentConfig) {
        alert("Experiment configuration is still loading. Please wait and try again.");
        return false;
      }
      if (!currentConfig.measure_api.url) {
        alert("Cannot start in live mode: Measurement API URL is not configured. Either set a URL in Edit Settings > Deploy / Measure APIs, or enable Dry Run mode.");
        return false;
      }
    }
    return true;
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${experiment.name}"? This cannot be undone.`)) return;
    await api.deleteExperiment(experiment.id);
    setExperiments(experiments.filter((e) => e.id !== experiment.id));
    setView("dashboard");
  };

  return (
    <div className="flex items-center gap-2">
      {experiment.status === "draft" && (
        <button
          onClick={() => {
            if (!validateBeforeStart()) return;
            action(() => fetch(`/api/experiments/${experiment.id}/start`, { method: "POST" }));
          }}
          disabled={busy}
          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
        >
          Start
        </button>
      )}

      {experiment.status === "running" && (
        <>
          <button
            onClick={() => action(() => fetch(`/api/experiments/${experiment.id}/pause`, { method: "POST" }))}
            disabled={busy}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
          >
            Pause
          </button>
          <button
            onClick={() => action(() => fetch(`/api/experiments/${experiment.id}/run-now`, { method: "POST" }))}
            disabled={busy}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
          >
            Run Now
          </button>
        </>
      )}

      {(experiment.status === "paused" || experiment.status === "error") && (
        <button
          onClick={() => {
            if (!validateBeforeStart()) return;
            action(() => fetch(`/api/experiments/${experiment.id}/resume`, { method: "POST" }));
          }}
          disabled={busy}
          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
        >
          Resume
        </button>
      )}

      <button
        onClick={handleDelete}
        disabled={busy}
        className="px-3 py-1.5 bg-zinc-800 hover:bg-red-600 disabled:opacity-50 text-zinc-400 hover:text-white text-xs font-medium rounded-lg transition-colors"
      >
        Delete
      </button>
    </div>
  );
}
