import { useStore } from "../store.js";
import { ExperimentCard } from "./ExperimentCard.js";

export function Dashboard() {
  const { experiments, setView } = useStore();

  if (experiments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto text-center">
        <div className="text-5xl mb-6">🧪</div>
        <h2 className="text-2xl font-bold text-white mb-3">Auto Research Dashboard</h2>
        <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
          Set up autonomous optimization loops for <strong className="text-zinc-300">anything</strong> — email copy, landing pages, ad creatives, prompts, and more.
          The AI generates variations of your content, deploys them, measures results, and keeps what works. Repeat forever.
        </p>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 mb-6 text-left w-full">
          <h3 className="text-sm font-medium text-zinc-300 mb-3">How it works</h3>
          <ol className="text-xs text-zinc-400 space-y-2">
            <li className="flex gap-2">
              <span className="text-blue-400 font-bold shrink-0">1.</span>
              <span><strong className="text-zinc-300">Create an experiment</strong> — define what you're optimizing, how to measure it, and paste your baseline content</span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-400 font-bold shrink-0">2.</span>
              <span><strong className="text-zinc-300">Hit start</strong> — the AI generates a challenger variant with a hypothesis about what will perform better</span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-400 font-bold shrink-0">3.</span>
              <span><strong className="text-zinc-300">Measure & compare</strong> — both versions are tested against your metric. The winner becomes the new baseline</span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-400 font-bold shrink-0">4.</span>
              <span><strong className="text-zinc-300">Learn & repeat</strong> — insights accumulate over time, making each iteration smarter than the last</span>
            </li>
          </ol>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setView("templates")}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors text-sm"
          >
            Browse Templates
          </button>
          <button
            onClick={() => setView("new-experiment")}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors text-sm"
          >
            + New Experiment
          </button>
        </div>

        <p className="text-xs text-zinc-600 mt-4">
          Tip: Start with <strong>Dry Run</strong> mode enabled — it simulates metrics so you can see the loop in action without connecting real APIs.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-white">Experiments</h2>
        <div className="text-sm text-zinc-500">
          {experiments.length} experiment{experiments.length !== 1 ? "s" : ""}
        </div>
      </div>
      <p className="text-sm text-zinc-500 mb-6">
        Click an experiment to view its progress, run history, and accumulated learnings.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {experiments.map((exp) => (
          <ExperimentCard key={exp.id} experiment={exp} />
        ))}
      </div>
    </div>
  );
}
