import { fetchJson } from "./http.js";

/**
 * Desearch (Bittensor SN22) — AI web search.
 * POST https://api.desearch.ai/search  { query, count, summary }
 * Auth: Authorization: <DESEARCH_API_KEY>
 * Docs: https://www.desearch.ai/docs/guide/apis/search-api
 */
export const DESEARCH = { name: "Desearch", netuid: 22, role: "evidence retrieval (web search with cited passages)" };

export function createDesearchClient({ mode = "mock", apiKey = process.env.DESEARCH_API_KEY, fixture } = {}) {
  return {
    ...DESEARCH,
    mode,
    async search(query, { count = 6 } = {}) {
      if (mode === "mock") {
        return { subnet: DESEARCH, mode, results: structuredClone(fixture.desearch.results).slice(0, count) };
      }
      if (!apiKey) throw new Error("DESEARCH_API_KEY is required in live mode");
      const data = await fetchJson("https://api.desearch.ai/search", {
        method: "POST",
        headers: { Authorization: apiKey, "Content-Type": "application/json" },
        body: { query, count, summary: false },
        subnet: "Desearch SN22",
      });
      const results = (data.results || []).map((r) => ({
        url: r.url, title: r.title, published_date: r.published_date ?? null, highlights: r.highlights || [],
      }));
      return { subnet: DESEARCH, mode, results };
    },
  };
}
