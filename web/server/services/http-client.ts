import type { ApiEndpointConfig } from "../types.js";

/**
 * Interpolate {{content}} placeholders in a template string.
 */
function interpolate(template: string, content: string): string {
  return template.replace(/\{\{content\}\}/g, content);
}

/**
 * Build headers with authentication.
 */
function buildHeaders(config: ApiEndpointConfig): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...config.headers,
  };

  switch (config.auth_type) {
    case "bearer":
      headers["Authorization"] = `Bearer ${config.auth_value}`;
      break;
    case "api_key":
      headers["X-API-Key"] = config.auth_value;
      break;
    case "basic":
      headers["Authorization"] = `Basic ${btoa(config.auth_value)}`;
      break;
  }

  return headers;
}

/**
 * Extract a value from a nested object using a dot-separated path.
 * E.g., "data.metrics.reply_rate" → obj.data.metrics.reply_rate
 */
function extractByPath(obj: unknown, path: string): unknown {
  if (!path) return obj;
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

/**
 * Make an HTTP request to a configured API endpoint.
 * Returns the parsed JSON response.
 */
export async function callApi(
  config: ApiEndpointConfig,
  content: string,
  retries = 2
): Promise<unknown> {
  const url = interpolate(config.url, content);
  const headers = buildHeaders(config);

  const options: RequestInit = {
    method: config.method,
    headers,
  };

  if (config.method !== "GET" && config.body_template) {
    options.body = interpolate(config.body_template, content);
  }

  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      }
      return await res.json();
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e));
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
      }
    }
  }

  throw lastError;
}

/**
 * Call an API and extract the metric value from the response.
 */
export async function measureMetric(
  config: ApiEndpointConfig,
  content: string
): Promise<number> {
  const response = await callApi(config, content);
  const value = extractByPath(response, config.response_metric_path);

  if (typeof value !== "number") {
    throw new Error(
      `Metric extraction failed: expected number at path "${config.response_metric_path}", got ${typeof value}: ${JSON.stringify(value)}`
    );
  }

  return value;
}
