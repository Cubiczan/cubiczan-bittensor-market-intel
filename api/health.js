import { emitOtlpSpan, getHealthTelemetry, logEvent } from "../src/observability.js";

export default function handler(req, res) {
  const t0 = Date.now();
  const payload = {
    project: "Cubiczan Governed Market-Intelligence Agent",
    track: "Track 3: Build with Bittensor Subnets",
    subnets: [
      { name: "Desearch", netuid: 22, role: "Evidence retrieval" },
      { name: "Synth", netuid: 50, role: "Probabilistic price forecast" },
      { name: "Chutes", netuid: 64, role: "Decentralized LLM synthesis" }
    ],
    liveKeysConfigured: Boolean(
      process.env.DESEARCH_API_KEY && process.env.SYNTH_API_KEY && process.env.CHUTES_API_KEY
    ),
    ...getHealthTelemetry("ok"),
  };
  const duration_ms = Date.now() - t0;
  logEvent({ event: "health.check", route: "/api/health", status: 200, duration_ms });
  emitOtlpSpan("GET /api/health", { "http.route": "/api/health", "http.status_code": 200 }, duration_ms);
  return res.status(200).json(payload);
}
