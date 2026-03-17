import { useEffect, useState } from "react";
import * as api from "../api.js";
import type { Learning } from "../types.js";

interface Props {
  experimentId: string;
}

export function LearningsPanel({ experimentId }: Props) {
  const [learnings, setLearnings] = useState<Learning[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.listLearnings(experimentId, search).then(setLearnings).catch(() => {});
  }, [experimentId, search]);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
        <h3 className="text-sm font-medium text-zinc-300">
          Learnings <span className="text-zinc-500">({learnings.length})</span>
        </h3>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search learnings..."
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1 text-xs text-white placeholder-zinc-600 w-48"
        />
      </div>

      {learnings.length === 0 ? (
        <div className="p-6 text-center text-zinc-500 text-sm">
          No learnings yet
        </div>
      ) : (
        <div className="divide-y divide-zinc-800 max-h-96 overflow-y-auto">
          {learnings.map((learning) => (
            <div key={learning.id} className="px-4 py-3">
              <p className="text-sm text-zinc-300">{learning.content}</p>
              <div className="flex items-center gap-2 mt-1 text-xs text-zinc-600">
                <span>{new Date(learning.created_at).toLocaleDateString()}</span>
                {learning.is_consolidated && (
                  <span className="px-1.5 py-0.5 bg-blue-500/20 text-blue-400 rounded-full">
                    consolidated
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
