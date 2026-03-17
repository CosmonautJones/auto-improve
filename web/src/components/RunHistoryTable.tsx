import { useState } from "react";
import { useStore } from "../store.js";
import { ContentDiff } from "./ContentDiff.js";
import type { Run } from "../types.js";

const winnerColors: Record<string, string> = {
  challenger: "text-emerald-400",
  baseline: "text-red-400",
  tie: "text-zinc-400",
  error: "text-red-500",
};

export function RunHistoryTable() {
  const { runs } = useStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (runs.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center text-zinc-500 text-sm">
        No runs yet. Start the experiment to begin the optimization loop.
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800">
        <h3 className="text-sm font-medium text-zinc-300">Run History</h3>
      </div>
      <div className="divide-y divide-zinc-800">
        {runs.map((run) => (
          <RunRow
            key={run.id}
            run={run}
            expanded={expandedId === run.id}
            onToggle={() => setExpandedId(expandedId === run.id ? null : run.id)}
          />
        ))}
      </div>
    </div>
  );
}

function RunRow({ run, expanded, onToggle }: { run: Run; expanded: boolean; onToggle: () => void }) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center gap-4 text-left hover:bg-zinc-800/50 transition-colors"
      >
        <span className="text-xs text-zinc-500 w-12">#{run.run_number}</span>
        <span className={`text-xs font-medium w-20 ${winnerColors[run.winner || "tie"]}`}>
          {run.winner === "challenger" ? "Challenger" : run.winner === "baseline" ? "Baseline" : run.winner === "error" ? "Error" : "Tie"}
        </span>
        <span className="text-xs text-zinc-400 flex-1 truncate">{run.hypothesis || run.error || "—"}</span>
        <div className="flex items-center gap-3 text-xs text-zinc-500">
          {run.baseline_metric !== null && (
            <span>B: {run.baseline_metric.toFixed(2)}</span>
          )}
          {run.challenger_metric !== null && (
            <span>C: {run.challenger_metric.toFixed(2)}</span>
          )}
        </div>
        <span className="text-zinc-600 text-xs">{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          {run.hypothesis && (
            <div>
              <span className="text-xs text-zinc-500 block mb-1">Hypothesis</span>
              <p className="text-sm text-zinc-300">{run.hypothesis}</p>
            </div>
          )}

          {run.error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <span className="text-xs text-red-400 block mb-1">Error</span>
              <p className="text-sm text-red-300 font-mono">{run.error}</p>
            </div>
          )}

          {run.baseline_content && run.challenger_content && (
            <ContentDiff
              baseline={run.baseline_content}
              challenger={run.challenger_content}
            />
          )}

          {run.learnings && (
            <div>
              <span className="text-xs text-zinc-500 block mb-1">Learning</span>
              <p className="text-sm text-zinc-300">{run.learnings}</p>
            </div>
          )}

          <div className="flex items-center gap-4 text-xs text-zinc-600">
            <span>Input: {run.cost_input_tokens.toLocaleString()} tokens</span>
            <span>Output: {run.cost_output_tokens.toLocaleString()} tokens</span>
            {run.completed_at && (
              <span>{new Date(run.completed_at).toLocaleString()}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
