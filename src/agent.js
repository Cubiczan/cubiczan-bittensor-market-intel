import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { AuditLedger } from "./governance/ledger.js";
import { sha256 } from "./governance/canonical.js";
import { evaluateBrief, screenEvidence, DEFAULT_POLICY } from "./governance/policy.js";
import { createDesearchClient } from "./subnets/desearch.js";
import { createSynthClient } from "./subnets/synth.js";
import { createChutesClient } from "./subnets/chutes.js";

export const FIXTURE_PATH = fileURLToPath(new URL("../fixtures/market-intel.json", import.meta.url));
export function loadFixture(path = FIXTURE_PATH) {
  return JSON.parse(readFileSync(path, "utf8"));
}

/**
 * Governed Market-Intelligence Agent pipeline:
 *  1. Desearch SN22  -> retrieve evidence
 *  2. G1 screen     -> quarantine injected sources
 *  3. Synth SN50    -> probabilistic forecast
 *  4. Chutes SN64   -> synthesize cited brief
 *  5. G2-G7 gates   -> APPROVE / REVIEW / BLOCK
 *  6. hash-chained audit ledger records every step
 */
export async function runAgent({
  query,
  asset = "SPY",
  horizon = "24h",
  mode = "mock",
  scenario = "clean",
  policy = {},
  ledger = new AuditLedger(),
  clients = null,
  fixture = loadFixture(),
} = {}) {
  query = query || fixture.query;
  const c = clients || {
    desearch: createDesearchClient({ mode, fixture }),
    synth: createSynthClient({ mode, fixture }),
    chutes: createChutesClient({ mode, fixture, scenario }),
  };
  const subnetsUsed = [];

  ledger.append("request", { query, asset, horizon, mode, policy: { ...DEFAULT_POLICY, ...policy } });

  // 1. evidence
  let search;
  try {
    search = await c.desearch.search(query);
    subnetsUsed.push({ name: search.subnet.name, netuid: search.subnet.netuid, mode: search.mode, ok: true });
  } catch (err) {
    search = { subnet: { name: "Desearch", netuid: 22 }, mode, results: [] };
    subnetsUsed.push({ name: "Desearch", netuid: 22, mode, ok: false, error: err.message });
  }
  ledger.append("subnet.desearch", { query, count: search.results.length, resultsHash: sha256(search.results), urls: search.results.map((r) => r.url) });

  // 2. screen
  const { kept, quarantined } = screenEvidence(search.results);
  ledger.append("governance.evidence_screen", { kept: kept.length, quarantined });

  // 3. forecast
  let synth;
  try {
    synth = await c.synth.forecast(asset, { horizon });
    subnetsUsed.push({ name: synth.subnet.name, netuid: synth.subnet.netuid, mode: synth.mode, ok: true });
  } catch (err) {
    synth = { subnet: { name: "Synth", netuid: 50 }, mode, forecast: { asset, horizon, available: false } };
    subnetsUsed.push({ name: "Synth", netuid: 50, mode, ok: false, error: err.message });
  }
  ledger.append("subnet.synth", { forecast: synth.forecast });

  // 4. synthesis
  let brief;
  try {
    brief = await c.chutes.synthesize(query, kept, synth.forecast, { scenario });
    subnetsUsed.push({ name: brief.subnet.name, netuid: brief.subnet.netuid, mode: brief.mode, ok: true });
  } catch (err) {
    brief = { subnet: { name: "Chutes", netuid: 64 }, mode, model: null, output: { summary: "", claims: [] } };
    subnetsUsed.push({ name: "Chutes", netuid: 64, mode, ok: false, error: err.message });
  }
  ledger.append("subnet.chutes", { model: brief.model, outputHash: sha256(brief.output), output: brief.output });

  // 5. gates
  const verdict = evaluateBrief({ query, evidence: kept, quarantined, forecast: synth.forecast, output: brief.output, policy });
  ledger.append("governance.verdict", { decision: verdict.decision, rules: verdict.rules });

  const receipt = {
    decision: verdict.decision,
    queryHash: sha256(query),
    evidenceHash: sha256(kept),
    forecastHash: sha256(synth.forecast),
    releasedHash: sha256(verdict.released),
    ledgerHead: null,
  };
  const final = ledger.append("receipt", receipt);
  receipt.ledgerHead = final.hash;

  return {
    query,
    mode,
    decision: verdict.decision,
    rules: verdict.rules,
    released: verdict.released,
    draft: brief.output,
    evidence: kept,
    quarantined,
    forecast: synth.forecast,
    subnetsUsed,
    receipt,
    audit: { entries: ledger.entries, verification: ledger.verify() },
  };
}
