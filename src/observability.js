// Standard OpenTelemetry (OTLP/HTTP) + structured JSON logging helper.
// Degrades cleanly to structured JSON stdout logging when OTLP env vars are unset.
const SERVICE_NAME = "cubiczan-bittensor-market-intel";
const STARTED_AT = Date.now();
const REDACT_RE = /(token|secret|password|passwd|api[_-]?key|auth|cookie|email|phone|ssn|card)/i;

let initialized = false;

function getOtlpEndpoint() {
  const raw =
    process.env.OTEL_EXPORTER_OTLP_ENDPOINT ||
    process.env.DAYTONA_OTEL_ENDPOINT ||
    "";
  const trimmed = raw.trim().replace(/[/]+$/, "");
  return trimmed.length > 0 ? trimmed : null;
}

function isOtlpConfigured() {
  return getOtlpEndpoint() !== null;
}

function parseOtlpHeaders() {
  const raw =
    process.env.OTEL_EXPORTER_OTLP_HEADERS ||
    process.env.DAYTONA_OTEL_HEADERS ||
    "";
  const headers = { "Content-Type": "application/json" };
  if (!raw.trim()) return headers;
  for (const pair of raw.split(",")) {
    const idx = pair.indexOf("=");
    if (idx > 0) {
      const k = pair.slice(0, idx).trim();
      const v = pair.slice(idx + 1).trim();
      if (k && v) headers[k] = v;
    }
  }
  return headers;
}

function sanitizeMeta(meta) {
  if (!meta) return undefined;
  const out = {};
  for (const [k, v] of Object.entries(meta)) {
    if (REDACT_RE.test(k)) {
      out[k] = "[REDACTED]";
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

function randomHex(bytes) {
  const arr = new Uint8Array(bytes);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

function toOtlpAttributes(obj) {
  return Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([key, v]) => ({
      key,
      value:
        typeof v === "number" && Number.isInteger(v)
          ? { intValue: String(v) }
          : typeof v === "number"
            ? { doubleValue: v }
            : typeof v === "boolean"
              ? { boolValue: v }
              : { stringValue: String(v).slice(0, 512) },
    }));
}

function postOtlp(urlPath, body) {
  const endpoint = getOtlpEndpoint();
  if (!endpoint) return;
  const url = endpoint.endsWith(urlPath) ? endpoint : endpoint + urlPath;
  try {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 2000) : null;
    void fetch(url, {
      method: "POST",
      headers: parseOtlpHeaders(),
      body: JSON.stringify(body),
      signal: controller?.signal,
    })
      .catch(() => {})
      .finally(() => {
        if (timer) clearTimeout(timer);
      });
  } catch {
    // Never throw from telemetry export
  }
}

function emitOtlpSpan(name, attrs = {}, durationMs = 0) {
  if (!isOtlpConfigured()) return;
  const endMs = Date.now();
  const startMs = Math.max(0, endMs - Math.max(0, Math.round(durationMs)));
  postOtlp("/v1/traces", {
    resourceSpans: [
      {
        resource: {
          attributes: toOtlpAttributes({
            "service.name": SERVICE_NAME,
            "service.version": process.env.VERCEL_GIT_COMMIT_SHA || process.env.GIT_COMMIT_SHA || "local",
            "telemetry.provider": "daytona-otel",
          }),
        },
        scopeSpans: [
          {
            scope: { name: "cubiczan.observability", version: "1.0.0" },
            spans: [
              {
                traceId: randomHex(16),
                spanId: randomHex(8),
                name,
                kind: 2,
                startTimeUnixNano: String(startMs) + "000000",
                endTimeUnixNano: String(endMs) + "000000",
                attributes: toOtlpAttributes(attrs),
              },
            ],
          },
        ],
      },
    ],
  });
}

function emitOtlpLog(severityText, body, attrs = {}) {
  if (!isOtlpConfigured()) return;
  const nowNs = String(Date.now()) + "000000";
  postOtlp("/v1/logs", {
    resourceLogs: [
      {
        resource: {
          attributes: toOtlpAttributes({
            "service.name": SERVICE_NAME,
            "telemetry.provider": "daytona-otel",
          }),
        },
        scopeLogs: [
          {
            scope: { name: "cubiczan.observability", version: "1.0.0" },
            logRecords: [
              {
                timeUnixNano: nowNs,
                severityText,
                body: { stringValue: body },
                attributes: toOtlpAttributes(attrs),
              },
            ],
          },
        ],
      },
    ],
  });
}

function logEvent(input) {
  const level = input.level ?? "info";
  const record = {
    ts: new Date().toISOString(),
    level,
    service: SERVICE_NAME,
    event: input.event,
    ...(input.route ? { route: input.route } : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.duration_ms !== undefined ? { duration_ms: input.duration_ms } : {}),
    ...(input.meta ? { meta: sanitizeMeta(input.meta) } : {}),
  };
  const line = JSON.stringify(record);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
  emitOtlpLog(level.toUpperCase(), input.event, {
    ...(input.route ? { "http.route": input.route } : {}),
    ...(input.status !== undefined ? { "http.status_code": input.status } : {}),
    ...(input.duration_ms !== undefined ? { "http.duration_ms": input.duration_ms } : {}),
  });
}

function logError(input) {
  const err = input.error;
  const errObj =
    err instanceof Error
      ? { name: err.name, message: err.message }
      : { name: "Error", message: String(err) };
  const record = {
    ts: new Date().toISOString(),
    level: "error",
    service: SERVICE_NAME,
    event: input.event,
    ...(input.route ? { route: input.route } : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.duration_ms !== undefined ? { duration_ms: input.duration_ms } : {}),
    error: errObj,
    ...(input.meta ? { meta: sanitizeMeta(input.meta) } : {}),
  };
  console.error(JSON.stringify(record));
  emitOtlpLog("ERROR", input.event + ": " + errObj.message, {
    "error.type": errObj.name,
    ...(input.route ? { "http.route": input.route } : {}),
    ...(input.status !== undefined ? { "http.status_code": input.status } : {}),
  });
}

function initObservability() {
  if (initialized) return;
  initialized = true;
  logEvent({
    event: "observability.initialized",
    meta: {
      otlp_configured: isOtlpConfigured(),
      env: process.env.VERCEL_ENV || process.env.NODE_ENV || "development",
    },
  });
  emitOtlpSpan("service.startup", { "service.name": SERVICE_NAME, "otlp.configured": isOtlpConfigured() }, 0);
}

function getHealthTelemetry(status = "ok") {
  return {
    status,
    service: SERVICE_NAME,
    timestamp: new Date().toISOString(),
    uptime_s: Math.floor((Date.now() - STARTED_AT) / 1000),
    telemetry: {
      otlp_configured: isOtlpConfigured(),
      provider: "daytona-otel",
      structured_logging: true,
    },
  };
}

export {
  getOtlpEndpoint,
  isOtlpConfigured,
  emitOtlpSpan,
  logEvent,
  logError,
  initObservability,
  getHealthTelemetry,
};
