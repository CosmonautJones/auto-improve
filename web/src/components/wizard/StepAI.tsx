import type { WizardData } from "../NewExperimentWizard.js";

interface Props {
  data: WizardData;
  update: (partial: Partial<WizardData>) => void;
}

const MODELS = [
  { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6", desc: "Best balance of speed, cost, and quality. Recommended for most experiments." },
  { value: "claude-opus-4-6", label: "Claude Opus 4.6", desc: "Most capable. Use for complex content that needs deep reasoning." },
  { value: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5", desc: "Fastest and cheapest. Good for simple variations like subject lines or titles." },
];

export function StepAI({ data, update }: Props) {
  const selectedModel = MODELS.find(m => m.value === data.ai_model) || MODELS[0];

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-400">
        Configure the AI that generates challenger variants. The model reads your baseline, accumulated learnings from past runs,
        and recent run history to produce an improved version with a hypothesis.
      </p>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1">Model</label>
        <select
          value={data.ai_model}
          onChange={(e) => update({ ai_model: e.target.value })}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
        >
          {MODELS.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
        <p className="text-xs text-zinc-500 mt-1">{selectedModel.desc}</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1">
          Temperature <span className="text-zinc-500 font-normal">({data.temperature})</span>
        </label>
        <div className="flex gap-2 mb-2">
          {[
            { label: "Conservative", value: 0.3, desc: "Safe, incremental" },
            { label: "Balanced", value: 0.7, desc: "Recommended" },
            { label: "Creative", value: 1.0, desc: "Wild, experimental" },
          ].map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => update({ temperature: preset.value })}
              className={`flex-1 px-2 py-1.5 text-xs rounded-lg border transition-colors ${
                data.temperature === preset.value
                  ? "border-blue-500 bg-blue-500/10 text-blue-400"
                  : "border-zinc-700 bg-zinc-800 text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={data.temperature}
          onChange={(e) => update({ temperature: parseFloat(e.target.value) })}
          className="w-full accent-blue-500"
        />
        <div className="flex justify-between text-xs text-zinc-600">
          <span>0.0</span>
          <span>1.0</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1">System Prompt (Domain Expertise)</label>
        <textarea
          value={data.system_prompt}
          onChange={(e) => update({ system_prompt: e.target.value })}
          placeholder="You are an expert cold email copywriter. Keep emails under 100 words. Never use spam trigger words."
          rows={4}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 font-mono"
        />
        <p className="text-xs text-zinc-600 mt-1">
          <strong className="text-zinc-500">How</strong> should the AI approach the task? This sets the AI's persona, constraints, and style.
          <span className="block mt-0.5">
            Differs from Goal Instructions (Step 1): Goal says <em>what</em> to optimize, this says <em>how</em> to think about it.
          </span>
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1">Context Documents</label>
        <textarea
          value={data.context_docs}
          onChange={(e) => update({ context_docs: e.target.value })}
          placeholder="Paste any reference material the AI should use (brand guidelines, audience info, constraints, etc.)..."
          rows={4}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600"
        />
        <p className="text-xs text-zinc-600 mt-1">
          Optional. Paste brand voice guidelines, target audience details, compliance rules, or any context that should constrain the AI's output.
        </p>
      </div>
    </div>
  );
}
