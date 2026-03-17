import { useState } from "react";

export function ExportMenu({ experimentId }: { experimentId: string }) {
  const [open, setOpen] = useState(false);

  const download = (format: "json" | "csv") => {
    window.open(`/api/experiments/${experimentId}/export?format=${format}`, "_blank");
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
      >
        Export
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-20 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl overflow-hidden">
            <button
              onClick={() => download("json")}
              className="block w-full text-left px-4 py-2 text-xs text-zinc-300 hover:bg-zinc-700 transition-colors"
            >
              Export as JSON
            </button>
            <button
              onClick={() => download("csv")}
              className="block w-full text-left px-4 py-2 text-xs text-zinc-300 hover:bg-zinc-700 transition-colors"
            >
              Export as CSV
            </button>
          </div>
        </>
      )}
    </div>
  );
}
