import { useState, useEffect } from "react";
import { useStore } from "../store.js";
import * as api from "../api.js";
import type { CreateExperimentRequest, ApiEndpointConfig, MetricDirection } from "../types.js";
import { StepGoal } from "./wizard/StepGoal.js";
import { StepMeasure } from "./wizard/StepMeasure.js";
import { StepDeploy } from "./wizard/StepDeploy.js";
import { StepAI } from "./wizard/StepAI.js";
import { StepBaseline } from "./wizard/StepBaseline.js";

const STEPS = ["Goal", "Baseline", "AI", "Deploy", "Measure"];

const emptyApi: ApiEndpointConfig = {
  url: "",
  method: "POST",
  headers: {},
  body_template: "",
  response_metric_path: "",
  auth_type: "none",
  auth_value: "",
};

export interface WizardData {
  name: string;
  description: string;
  metric_name: string;
  metric_direction: MetricDirection;
  optimization_target: string;
  baseline_content: string;
  loop_interval_minutes: number;
  max_runs: number | null;
  dry_run: boolean;
  deploy_api: ApiEndpointConfig;
  measure_api: ApiEndpointConfig;
  ai_model: string;
  system_prompt: string;
  context_docs: string;
  temperature: number;
}

function makeDefaultData(): WizardData {
  return {
    name: "",
    description: "",
    metric_name: "",
    metric_direction: "maximize",
    optimization_target: "",
    baseline_content: "",
    loop_interval_minutes: 60,
    max_runs: null,
    dry_run: true,
    deploy_api: { ...emptyApi },
    measure_api: { ...emptyApi, method: "GET" },
    ai_model: "claude-sonnet-4-6",
    system_prompt: "",
    context_docs: "",
    temperature: 0.7,
  };
}

export function NewExperimentWizard() {
  const { setView, setExperiments, experiments, wizardTemplate, clearWizardTemplate } = useStore();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [fromTemplate, setFromTemplate] = useState<string | null>(null);

  const [data, setData] = useState<WizardData>(makeDefaultData);

  // Pre-fill from template when one is set
  useEffect(() => {
    if (wizardTemplate) {
      const cfg = wizardTemplate.config as Record<string, unknown>;
      const expCfg = cfg.experiment_config as Record<string, unknown> | undefined;

      setData({
        name: (cfg.name as string) || wizardTemplate.name,
        description: (cfg.description as string) || wizardTemplate.description,
        metric_name: (cfg.metric_name as string) || "",
        metric_direction: (cfg.metric_direction as MetricDirection) || "maximize",
        optimization_target: (cfg.optimization_target as string) || "",
        baseline_content: (cfg.baseline_content as string) || "",
        loop_interval_minutes: (cfg.loop_interval_minutes as number) || 60,
        max_runs: (cfg.max_runs as number | null) ?? null,
        dry_run: cfg.dry_run !== false,
        deploy_api: (expCfg?.deploy_api as ApiEndpointConfig) || { ...emptyApi },
        measure_api: (expCfg?.measure_api as ApiEndpointConfig) || { ...emptyApi, method: "GET" },
        ai_model: (expCfg?.ai_model as string) || "claude-sonnet-4-6",
        system_prompt: (expCfg?.system_prompt as string) || "",
        context_docs: (expCfg?.context_docs as string) || "",
        temperature: (expCfg?.temperature as number) ?? 0.7,
      });

      setFromTemplate(wizardTemplate.name);
      clearWizardTemplate();
    }
  }, [wizardTemplate, clearWizardTemplate]);

  const update = (partial: Partial<WizardData>) => setData((prev) => ({ ...prev, ...partial }));

  const canProceed = () => {
    if (step === 0) return data.name && data.metric_name;
    return true;
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const req: CreateExperimentRequest = {
        name: data.name,
        description: data.description,
        metric_name: data.metric_name,
        metric_direction: data.metric_direction,
        optimization_target: data.optimization_target,
        baseline_content: data.baseline_content,
        loop_interval_minutes: data.loop_interval_minutes,
        max_runs: data.max_runs,
        dry_run: data.dry_run,
        config: {
          deploy_api: data.deploy_api,
          measure_api: data.measure_api,
          ai_model: data.ai_model,
          system_prompt: data.system_prompt,
          context_docs: data.context_docs,
          temperature: data.temperature,
        },
      };

      const created = await api.createExperiment(req);
      setExperiments([created, ...experiments]);
      setView("experiment", created.id);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to create experiment");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-white">New Experiment</h2>
        <button
          onClick={() => setView("dashboard")}
          className="text-sm text-zinc-500 hover:text-white transition-colors"
        >
          Cancel
        </button>
      </div>

      {fromTemplate && (
        <div className="mb-4 px-3 py-2 bg-blue-500/10 border border-blue-500/20 rounded-lg text-sm text-blue-400">
          Pre-filled from template: <strong>{fromTemplate}</strong> — review each step and customize as needed.
        </div>
      )}

      {!fromTemplate && (
        <p className="text-sm text-zinc-500 mb-4">
          Set up an autonomous optimization loop. The AI will generate variations of your content, deploy them, measure results, and keep what works.
        </p>
      )}

      {/* Step indicators */}
      <div className="flex gap-2 mb-8">
        {STEPS.map((name, i) => (
          <button
            key={name}
            onClick={() => i < step && setStep(i)}
            className={`flex-1 text-center py-2 text-xs font-medium rounded-lg transition-colors ${
              i === step
                ? "bg-blue-600 text-white"
                : i < step
                ? "bg-zinc-800 text-blue-400 cursor-pointer"
                : "bg-zinc-900 text-zinc-600"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Step content */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        {step === 0 && <StepGoal data={data} update={update} />}
        {step === 1 && <StepBaseline data={data} update={update} />}
        {step === 2 && <StepAI data={data} update={update} />}
        {step === 3 && <StepDeploy data={data} update={update} />}
        {step === 4 && <StepMeasure data={data} update={update} />}
      </div>

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        <button
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0}
          className="px-4 py-2 text-sm text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canProceed()}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={saving || !canProceed()}
            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {saving ? "Creating..." : "Create Experiment"}
          </button>
        )}
      </div>
    </div>
  );
}
