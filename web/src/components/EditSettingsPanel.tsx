import { useState } from "react";
import * as api from "../api.js";
import { useStore } from "../store.js";
import { ApiConfigForm } from "./ApiConfigForm.js";
import type { Experiment, ExperimentConfig, ApiEndpointConfig, MetricDirection } from "../types.js";

interface Props {
  experiment: Experiment;
  config: ExperimentConfig | null;
  onClose: () => void;
  onSaved: () => void;
}

const MODELS = [
  { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
  { value: "claude-opus-4-6", label: "Claude Opus 4.6" },
  { value: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5" },
];

type Tab = "general" | "ai" | "apis";

export function EditSettingsPanel({ experiment, config, onClose, onSaved }: Props) {
  const { updateExperiment: updateStore } = useStore();
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<Tab>("general");

  // General fields
  const [name, setName] = useState(experiment.name);
  const [description, setDescription] = useState(experiment.description);
  const [metricName, setMetricName] = useState(experiment.metric_name);
  const [metricDirection, setMetricDirection] = useState<MetricDirection>(experiment.metric_direction);
  const [optimizationTarget, setOptimizationTarget] = useState(experiment.optimization_target);
  const [baselineContent, setBaselineContent] = useState(experiment.baseline_content);
  const [loopInterval, setLoopInterval] = useState(experiment.loop_interval_minutes);
  const [maxRuns, setMaxRuns] = useState<number | null>(experiment.max_runs);
  const [dryRun, setDryRun] = useState(experiment.dry_run);

  // AI fields
  const [aiModel, setAiModel] = useState(config?.ai_model || "claude-sonnet-4-6");
  const [systemPrompt, setSystemPrompt] = useState(config?.system_prompt || "");
  const [contextDocs, setContextDocs] = useState(config?.context_docs || "");
  const [temperature, setTemperature] = useState(config?.temperature ?? 0.7);

  // API fields
  const emptyApi: ApiEndpointConfig = { url: "", method: "POST", headers: {}, body_template: "", response_metric_path: "", auth_type: "none", auth_value: "" };
  const [deployApi, setDeployApi] = useState<ApiEndpointConfig>(config?.deploy_api || { ...emptyApi });
  const [measureApi, setMeasureApi] = useState<ApiEndpointConfig>(config?.measure_api || { ...emptyApi, method: "GET" });

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateExperiment(experiment.id, {
        name,
        description,
        metric_name: metricName,
        metric_direction: metricDirection,
        optimization_target: optimizationTarget,
        baseline_content: baselineContent,
        loop_interval_minutes: loopInterval,
        max_runs: maxRuns,
        dry_run: dryRun,
        config: {
          ai_model: aiModel,
          system_prompt: systemPrompt,
          context_docs: contextDocs,
          temperature,
          deploy_api: deployApi,
          measure_api: measureApi,
        },
      } as Parameters<typeof api.updateExperiment>[1]);
      updateStore(updated);
      onClose();
      onSaved();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "general", label: "General" },
    { key: "ai", label: "AI Settings" },
    { key: "apis", label: "Deploy / Measure APIs" },
  ];

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl">
      <div className="flex items-center justify-between p-4 border-b border-zinc-800">
        <h3 className="text-sm font-medium text-white">Edit Settings</h3>
        <button onClick={onClose} className="text-xs text-zinc-500 hover:text-white transition-colors">
          Cancel
        </button>
      </div>

      {experiment.total_runs > 0 && (
        <div className="mx-4 mt-3 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-300">
          Changing settings mid-experiment may affect comparability with earlier runs.
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 px-4 pt-3">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              tab === t.key ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
        {tab === "general" && (
          <>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Metric Name</label>
                <input
                  type="text"
                  value={metricName}
                  onChange={(e) => setMetricName(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Direction</label>
                <select
                  value={metricDirection}
                  onChange={(e) => setMetricDirection(e.target.value as MetricDirection)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="maximize">Maximize</option>
                  <option value="minimize">Minimize</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Goal Instructions</label>
              <textarea
                value={optimizationTarget}
                onChange={(e) => setOptimizationTarget(e.target.value)}
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Baseline Content</label>
              <textarea
                value={baselineContent}
                onChange={(e) => setBaselineContent(e.target.value)}
                rows={4}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Loop Interval (min)</label>
                <input
                  type="number"
                  min="1"
                  value={loopInterval}
                  onChange={(e) => setLoopInterval(parseInt(e.target.value) || 60)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Max Runs</label>
                <input
                  type="number"
                  min="1"
                  value={maxRuns ?? ""}
                  onChange={(e) => setMaxRuns(e.target.value ? parseInt(e.target.value) : null)}
                  placeholder="Unlimited"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="edit-dry-run"
                checked={dryRun}
                onChange={(e) => setDryRun(e.target.checked)}
                className="rounded border-zinc-600 bg-zinc-700 text-blue-500 focus:ring-blue-500 w-4 h-4"
              />
              <label htmlFor="edit-dry-run" className="text-sm text-zinc-300 cursor-pointer">
                Dry Run Mode
              </label>
            </div>
          </>
        )}

        {tab === "ai" && (
          <>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Model</label>
              <select
                value={aiModel}
                onChange={(e) => setAiModel(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
              >
                {MODELS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Temperature ({temperature})
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-zinc-600">
                <span>Conservative</span>
                <span>Creative</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">System Prompt</label>
              <textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                rows={4}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Context Documents</label>
              <textarea
                value={contextDocs}
                onChange={(e) => setContextDocs(e.target.value)}
                rows={4}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
          </>
        )}

        {tab === "apis" && (
          <>
            <div>
              <h4 className="text-xs font-medium text-zinc-400 mb-2">Deploy API</h4>
              <ApiConfigForm label="Deploy" value={deployApi} onChange={setDeployApi} />
            </div>
            <div className="border-t border-zinc-800 pt-4">
              <h4 className="text-xs font-medium text-zinc-400 mb-2">Measure API</h4>
              <ApiConfigForm label="Measure" value={measureApi} onChange={setMeasureApi} />
            </div>
          </>
        )}
      </div>

      <div className="flex justify-end gap-2 p-4 border-t border-zinc-800">
        <button
          onClick={onClose}
          className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving || !name || !metricName}
          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
