import { useEffect, useState } from "react";
import * as api from "../api.js";
import { useStore } from "../store.js";
import type { Template } from "../types.js";

export function TemplateLibrary() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const { setView } = useStore();

  useEffect(() => {
    api.listTemplates()
      .then(setTemplates)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = [...new Set(templates.map((t) => t.category))];

  if (loading) {
    return <div className="text-zinc-500 text-center py-12">Loading templates...</div>;
  }

  if (templates.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-zinc-300 mb-2">Template Library</h2>
        <p className="text-zinc-500 mb-4">No templates yet. Templates will be seeded on first run.</p>
        <button
          onClick={() => setView("new-experiment")}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors text-sm"
        >
          Create From Scratch
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Templates</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Pre-configured experiments ready to go. Click any template to create an experiment with all settings pre-filled — just add your API keys and hit start.
        </p>
      </div>

      {categories.map((category) => (
        <div key={category} className="mb-8">
          <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-3">
            {category}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {templates
              .filter((t) => t.category === category)
              .map((template) => (
                <TemplateCard key={template.id} template={template} />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TemplateCard({ template }: { template: Template }) {
  const { startFromTemplate } = useStore();

  const cfg = template.config;
  const metricInfo = cfg && "metric_name" in cfg
    ? `${(cfg as Record<string, unknown>).metric_direction === "maximize" ? "Maximize" : "Minimize"} ${(cfg as Record<string, unknown>).metric_name}`
    : null;

  return (
    <div
      onClick={() => startFromTemplate(template)}
      className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 cursor-pointer hover:border-zinc-600 hover:bg-zinc-800/50 transition-all group"
    >
      <h4 className="font-semibold text-white mb-1 group-hover:text-blue-400 transition-colors">
        {template.name}
      </h4>
      <p className="text-xs text-zinc-400 mb-3">{template.description}</p>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="px-2 py-0.5 bg-zinc-800 text-zinc-400 text-xs rounded-full">
          {template.category}
        </span>
        {metricInfo && (
          <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 text-xs rounded-full">
            {metricInfo}
          </span>
        )}
        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-xs rounded-full">
          Dry run ready
        </span>
      </div>
    </div>
  );
}
