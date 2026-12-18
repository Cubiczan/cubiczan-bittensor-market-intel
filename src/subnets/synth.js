import { fetchJson } from "./http.js";

/**
 * Synth (Bittensor SN50) — probabilistic price forecasts.
 * GET https://api.synthdata.co/insights/prediction-percentiles?asset=BTC&horizon=24h
 * Auth: Authorization: Apikey <SYNTH_API_KEY>
 * Docs: https://docs.synthdata.co/prediction-percentiles
 */
export const SYNTH = { name: "Synth", netuid: 50, role: "probabilistic market forecast (price percentiles)" };

/** Reduce the percentile path to a compact, deterministic risk snapshot. */
export function summarizeForecast(data, { asset, horizon }) {
  const path = data?.forecast_future?.percentiles || [];
  if (!path.length || typeof data.current_price !== "number") {
    return { asset, horizon, available: false };
  }
  const last = path[path.length - 1];
  const current = data.current_price;
  const p05 = Number(last["0.05"]);
  const p50 = Number(last["0.5"]);
  const p95 = Number(last["0.95"]);
  const round = (x) => Math.round(x * 10000) / 10000;
  return {
    asset,
    horizon,
    available: true,
    currentPrice: current,
    median: p50,
    low05: p05,
    high95: p95,
    medianMovePct: round(((p50 - current) / current) * 100),
    bandWidthPct: round(((p95 - p05) / current) * 100),
    steps: path.length,
  };
}

export function createSynthClient({ mode = "mock", apiKey = process.env.SYNTH_API_KEY, fixture } = {}) {
  return {
    ...SYNTH,
    mode,
    async forecast(asset, { horizon = "24h" } = {}) {
      let data;
      if (mode === "mock") {
        data = structuredClone(fixture.synth);
      } else {
        if (!apiKey) throw new Error("SYNTH_API_KEY is required in live mode");
        data = await fetchJson(
          "https://api.synthdata.co/insights/prediction-percentiles?asset=" + encodeURIComponent(asset) + "&horizon=" + encodeURIComponent(horizon),
          { headers: { Authorization: "Apikey " + apiKey }, subnet: "Synth SN50" },
        );
      }
      return { subnet: SYNTH, mode, forecast: summarizeForecast(data, { asset, horizon }) };
    },
  };
}
