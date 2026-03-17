import type { WizardData } from "../NewExperimentWizard.js";

interface Props {
  data: WizardData;
  update: (partial: Partial<WizardData>) => void;
}

export function StepBaseline({ data, update }: Props) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-400">
        Paste your current best content below. This is the <strong className="text-zinc-300">baseline</strong> — the starting point
        that the AI will try to beat. When a challenger wins, it automatically becomes the new baseline.
      </p>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1">Baseline Content</label>
        <textarea
          value={data.baseline_content}
          onChange={(e) => update({ baseline_content: e.target.value })}
          placeholder="Paste your current best content here. The AI will try to improve upon this."
          rows={8}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 font-mono"
        />
        <p className="text-xs text-zinc-600 mt-1">
          This can be anything: email copy, a landing page headline, ad text, a prompt, JSON config — the system treats it as a string.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1">Loop Interval (minutes)</label>
          <input
            type="number"
            min="1"
            value={data.loop_interval_minutes}
            onChange={(e) => update({ loop_interval_minutes: parseInt(e.target.value) || 60 })}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
          />
          <p className="text-xs text-zinc-600 mt-1">How often a new run executes. Shorter = faster iteration, higher API costs.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1">Max Runs</label>
          <input
            type="number"
            min="1"
            value={data.max_runs ?? ""}
            onChange={(e) => update({ max_runs: e.target.value ? parseInt(e.target.value) : null })}
            placeholder="Unlimited"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600"
          />
          <p className="text-xs text-zinc-600 mt-1">Leave blank for unlimited. The experiment auto-completes when this is reached.</p>
        </div>
      </div>

      <div className="flex items-center gap-3 bg-zinc-800/50 rounded-lg p-4">
        <input
          type="checkbox"
          id="dry-run"
          checked={data.dry_run}
          onChange={(e) => update({ dry_run: e.target.checked })}
          className="rounded border-zinc-600 bg-zinc-700 text-blue-500 focus:ring-blue-500 w-4 h-4"
        />
        <div>
          <label htmlFor="dry-run" className="text-sm font-medium text-zinc-300 cursor-pointer">
            Dry Run Mode
          </label>
          <p className="text-xs text-zinc-500 mt-0.5">
            Recommended for first-time setup. Skips deploy/measure API calls and simulates metrics with random values.
            The AI still generates real challenger variants and learnings — only the measurement is fake.
            Turn this off when you're ready to connect real APIs.
          </p>
        </div>
      </div>

      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-xs text-emerald-300">
        <strong>Ready to go!</strong> After creating, you'll land on the experiment detail page. Hit "Start" to kick off the loop.
        You can pause, resume, or trigger individual runs at any time.
      </div>
    </div>
  );
}
