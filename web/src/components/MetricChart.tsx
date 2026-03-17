import { useStore } from "../store.js";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

export function MetricChart() {
  const { runs, currentExperiment } = useStore();

  const data = [...runs]
    .filter((r) => r.completed_at && r.baseline_metric !== null)
    .reverse()
    .map((r) => ({
      run: r.run_number,
      baseline: r.baseline_metric,
      challenger: r.challenger_metric,
      winner: r.winner,
    }));

  if (data.length === 0) return null;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-sm font-medium text-zinc-300">Metric Progression</h3>
        {currentExperiment && (
          <span className="text-xs text-zinc-500 flex items-center gap-1">
            {currentExperiment.metric_direction === "maximize" ? (
              <><span className="text-emerald-400">&#9650;</span> higher is better</>
            ) : (
              <><span className="text-blue-400">&#9660;</span> lower is better</>
            )}
          </span>
        )}
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis
              dataKey="run"
              stroke="#71717a"
              fontSize={12}
              label={{ value: "Run #", position: "insideBottom", offset: -5, fill: "#71717a" }}
            />
            <YAxis stroke="#71717a" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#18181b",
                border: "1px solid #3f3f46",
                borderRadius: "8px",
                color: "#fafafa",
                fontSize: "12px",
              }}
            />
            <Line
              type="monotone"
              dataKey="baseline"
              stroke="#71717a"
              strokeWidth={1}
              dot={{ r: 3, fill: "#71717a" }}
              name="Baseline"
            />
            <Line
              type="monotone"
              dataKey="challenger"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={(props: Record<string, unknown>) => {
                const { cx, cy, payload } = props as { cx: number; cy: number; payload: { winner: string } };
                const color = payload.winner === "challenger" ? "#22c55e" : payload.winner === "baseline" ? "#ef4444" : "#71717a";
                return <circle cx={cx} cy={cy} r={4} fill={color} stroke="none" />;
              }}
              name="Challenger"
            />
            {currentExperiment?.current_best_metric != null && (
              <ReferenceLine
                y={currentExperiment?.current_best_metric}
                stroke="#22c55e"
                strokeDasharray="5 5"
                label={{ value: "Best", fill: "#22c55e", fontSize: 10 }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500" /> Challenger won
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500" /> Baseline won
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-zinc-500" /> Tie
        </span>
      </div>
    </div>
  );
}
