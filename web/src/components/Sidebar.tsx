import { useState, useEffect } from "react";
import { useStore } from "../store.js";
import { onWsStatus } from "../ws.js";
import type { WsStatus } from "../ws.js";

const statusConfig: Record<WsStatus, { color: string; label: string }> = {
  connected: { color: "bg-emerald-400", label: "Connected" },
  reconnecting: { color: "bg-amber-400 animate-pulse", label: "Reconnecting..." },
  disconnected: { color: "bg-red-400", label: "Disconnected" },
};

export function Sidebar() {
  const { currentView, setView, experiments } = useStore();
  const [wsStatus, setWsStatus] = useState<WsStatus>("disconnected");

  useEffect(() => {
    return onWsStatus(setWsStatus);
  }, []);

  const running = experiments.filter((e) => e.status === "running").length;
  const total = experiments.length;
  const status = statusConfig[wsStatus];

  return (
    <aside className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col">
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-white">Auto Research</h1>
          <div className="flex items-center gap-1.5" title={status.label}>
            <span className={`w-2 h-2 rounded-full ${status.color}`} />
          </div>
        </div>
        <p className="text-xs text-zinc-500 mt-1">AI-powered optimization loops</p>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        <button
          onClick={() => setView("dashboard")}
          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
            currentView === "dashboard"
              ? "bg-zinc-800 text-white"
              : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
          }`}
        >
          Dashboard
          {running > 0 && (
            <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-full text-xs bg-emerald-500/20 text-emerald-400">
              {running} running
            </span>
          )}
        </button>

        <button
          onClick={() => setView("templates")}
          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
            currentView === "templates"
              ? "bg-zinc-800 text-white"
              : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
          }`}
        >
          Templates
        </button>
      </nav>

      {/* Stats summary */}
      {total > 0 && (
        <div className="px-4 py-3 border-t border-zinc-800 text-xs text-zinc-500 space-y-1">
          <div className="flex justify-between">
            <span>Experiments</span>
            <span className="text-zinc-400">{total}</span>
          </div>
          <div className="flex justify-between">
            <span>Running</span>
            <span className={running > 0 ? "text-emerald-400" : "text-zinc-400"}>{running}</span>
          </div>
        </div>
      )}

      <div className="p-3 border-t border-zinc-800">
        <button
          onClick={() => setView("new-experiment")}
          className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          + New Experiment
        </button>
      </div>
    </aside>
  );
}
