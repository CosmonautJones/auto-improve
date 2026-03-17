import type { WizardData } from "../NewExperimentWizard.js";
import type { MetricDirection } from "../../types.js";

interface Props {
  data: WizardData;
  update: (partial: Partial<WizardData>) => void;
}

export function StepGoal({ data, update }: Props) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-400">
        Define what you're optimizing. Give the experiment a name and tell the AI what metric to chase.
      </p>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1">Experiment Name</label>
        <input
          type="text"
          value={data.name}
          onChange={(e) => update({ name: e.target.value })}
          placeholder="e.g., Cold Email Reply Rate"
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600"
        />
        <p className="text-xs text-zinc-600 mt-1">A short label for this experiment. Shows on the dashboard.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1">Description</label>
        <textarea
          value={data.description}
          onChange={(e) => update({ description: e.target.value })}
          placeholder="What are you trying to optimize?"
          rows={2}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1">Metric Name</label>
          <input
            type="text"
            value={data.metric_name}
            onChange={(e) => update({ metric_name: e.target.value })}
            placeholder="e.g., reply_rate"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600"
          />
          <p className="text-xs text-zinc-600 mt-1">The number you're tracking (e.g. open_rate, ctr, conversion_rate)</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1">Direction</label>
          <select
            value={data.metric_direction}
            onChange={(e) => update({ metric_direction: e.target.value as MetricDirection })}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
          >
            <option value="maximize">Maximize (higher is better)</option>
            <option value="minimize">Minimize (lower is better)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1">Goal Instructions</label>
        <textarea
          value={data.optimization_target}
          onChange={(e) => update({ optimization_target: e.target.value })}
          placeholder="Describe what the AI should try to optimize, e.g., 'Increase the reply rate of cold outreach emails by testing different subject lines, opening hooks, and CTAs'"
          rows={3}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600"
        />
        <p className="text-xs text-zinc-600 mt-1">
          <strong className="text-zinc-500">What</strong> should the AI optimize? This tells the AI the goal and which levers to pull.
          <span className="block mt-0.5">Example: "Increase reply rate by testing subject lines, opening hooks, and CTAs."</span>
        </p>
      </div>
    </div>
  );
}
