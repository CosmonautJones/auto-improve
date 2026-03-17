import { useEffect, useState } from "react";
import { useStore } from "../store.js";
import type { Experiment, Run } from "../types.js";
import * as api from "../api.js";
import { LineChart, Line, ResponsiveContainer } from "recharts";

const statusColors: Record<string, string> = {
  draft: "bg-zinc-600",
  running: "bg-emerald-500",
  paused: "bg-amber-500",
  completed: "bg-blue-500",
  error: "bg-red-500",
};

export function ExperimentCard({ experiment }: { experiment: Experiment }) {
  const { setView } = useStore();
  const [sparkData, setSparkData] = useState<{ value: number }[]>([]);

  useEffect(() => {
    api.listRuns(experiment.id, 20).then(({ runs }) => {
      setSparkData(
        runs
          .filter((r: Run) => r.challenger_metric !== null)
          .reverse()
          .map((r: Run) => ({ value: r.challenger_metric ?? 0 }))
      );
    }).catch(() => {});
  }, [experiment.id, experiment.total_runs]);

  return (
    <div
      onClick={() => setView("experiment", experiment.id)}
      className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 cursor-pointer hover:border-zinc-700 transition-colors"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-white">{experiment.name}</h3>
          <p className="text-xs text-zinc-500 mt-0.5">{experiment.metric_name}</p>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-xs text-white ${statusColors[experiment.status]}`}>
          {experiment.status}
        </span>
      </div>

      {sparkData.length > 1 && (
        <div className="h-12 mb-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkData}>
              <Line
                type="monotone"
                dataKey="value"
                stroke="#3b82f6"
                strokeWidth={1.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>{experiment.total_runs} runs</span>
        {experiment.current_best_metric !== null && (
          <span className="text-zinc-300">
            Best: {experiment.current_best_metric.toFixed(2)}
          </span>
        )}
        <span>{experiment.dry_run ? "Dry run" : "Live"}</span>
      </div>
    </div>
  );
}
