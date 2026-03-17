import { useEffect, useState } from "react";

interface CostData {
  total_input_tokens: number;
  total_output_tokens: number;
  estimated_cost_usd: number;
}

export function CostSummary({ experimentId }: { experimentId: string }) {
  const [cost, setCost] = useState<CostData | null>(null);

  useEffect(() => {
    fetch(`/api/experiments/${experimentId}/cost`)
      .then((r) => r.json())
      .then(setCost)
      .catch(() => {});
  }, [experimentId]);

  if (!cost || cost.total_input_tokens === 0) return null;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-6">
      <div>
        <span className="text-xs text-zinc-500">Total Cost</span>
        <p className="text-lg font-semibold text-white">${cost.estimated_cost_usd.toFixed(4)}</p>
      </div>
      <div>
        <span className="text-xs text-zinc-500">Input Tokens</span>
        <p className="text-sm text-zinc-300">{cost.total_input_tokens.toLocaleString()}</p>
      </div>
      <div>
        <span className="text-xs text-zinc-500">Output Tokens</span>
        <p className="text-sm text-zinc-300">{cost.total_output_tokens.toLocaleString()}</p>
      </div>
    </div>
  );
}
