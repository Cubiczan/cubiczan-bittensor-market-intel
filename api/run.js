import { runAgent, loadFixture } from "../src/agent.js";
import { AuditLedger } from "../src/governance/ledger.js";

export const sharedLedger = new AuditLedger();

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "method not allowed" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const fixture = loadFixture();
    const hasLiveKeys = Boolean(
      process.env.DESEARCH_API_KEY && process.env.SYNTH_API_KEY && process.env.CHUTES_API_KEY
    );
    const mode = body.mode === "live" && hasLiveKeys ? "live" : "mock";
    const result = await runAgent({
      query: typeof body.query === "string" && body.query.trim() ? body.query.trim() : fixture.query,
      asset: typeof body.asset === "string" && body.asset.trim() ? body.asset.trim().toUpperCase() : fixture.asset,
      scenario: ["clean", "unsupported", "advice", "injected"].includes(body.scenario) ? body.scenario : "clean",
      mode,
      ledger: sharedLedger,
      fixture,
    });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}
