import type { ApiEndpointConfig, AuthType, HttpMethod } from "../types.js";

interface Props {
  label: string;
  value: ApiEndpointConfig;
  onChange: (config: ApiEndpointConfig) => void;
}

const METHODS: HttpMethod[] = ["GET", "POST", "PUT", "PATCH", "DELETE"];
const AUTH_TYPES: { value: AuthType; label: string }[] = [
  { value: "none", label: "None" },
  { value: "bearer", label: "Bearer Token" },
  { value: "api_key", label: "API Key" },
  { value: "basic", label: "Basic Auth" },
];

export function ApiConfigForm({ label, value, onChange }: Props) {
  const update = (partial: Partial<ApiEndpointConfig>) => {
    onChange({ ...value, ...partial });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-zinc-300">{label}</h3>

      <div className="flex gap-3">
        <select
          value={value.method}
          onChange={(e) => update({ method: e.target.value as HttpMethod })}
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white w-28"
        >
          {METHODS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <input
          type="text"
          value={value.url}
          onChange={(e) => update({ url: e.target.value })}
          placeholder="https://api.example.com/endpoint"
          className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-zinc-500 mb-1">Auth Type</label>
          <select
            value={value.auth_type}
            onChange={(e) => update({ auth_type: e.target.value as AuthType })}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white"
          >
            {AUTH_TYPES.map((a) => (
              <option key={a.value} value={a.value}>{a.label}</option>
            ))}
          </select>
        </div>
        {value.auth_type !== "none" && (
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Auth Value</label>
            <input
              type="password"
              value={value.auth_value}
              onChange={(e) => update({ auth_value: e.target.value })}
              placeholder={value.auth_type === "basic" ? "user:pass" : "token"}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600"
            />
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs text-zinc-500 mb-1">
          Headers (JSON)
        </label>
        <textarea
          value={JSON.stringify(value.headers, null, 2)}
          onChange={(e) => {
            try { update({ headers: JSON.parse(e.target.value) }); } catch {}
          }}
          rows={2}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white font-mono placeholder-zinc-600"
          placeholder='{}'
        />
      </div>

      {value.method !== "GET" && (
        <div>
          <label className="block text-xs text-zinc-500 mb-1">
            Body Template <span className="text-zinc-600">(use {"{{content}}"} placeholder)</span>
          </label>
          <textarea
            value={value.body_template}
            onChange={(e) => update({ body_template: e.target.value })}
            rows={3}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white font-mono placeholder-zinc-600"
            placeholder={'{"content": "{{content}}"}'}
          />
        </div>
      )}

      <div>
        <label className="block text-xs text-zinc-500 mb-1">
          Response Metric Path <span className="text-zinc-600">(dot notation, e.g. data.metrics.rate)</span>
        </label>
        <input
          type="text"
          value={value.response_metric_path}
          onChange={(e) => update({ response_metric_path: e.target.value })}
          placeholder="data.metrics.reply_rate"
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600"
        />
      </div>
    </div>
  );
}
