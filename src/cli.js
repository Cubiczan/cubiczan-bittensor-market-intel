#!/usr/bin/env node
import { runAgent, loadFixture } from "./agent.js";
import { AuditLedger } from "./governance/ledger.js";

// Usage: node src/cli.js ["question"] [--asset SPY] [--scenario clean|unsupported|advice|injected] [--live] [--ledger path.jsonl] [--json]
const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const has = (name) => args.includes(name);
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && ["--asset", "--scenario", "--ledger"].includes(args[i - 1])));

const fixture = loadFixture();
const ledgerFile = flag("--ledger", null);
const ledger = new AuditLedger({ file: ledgerFile });
const result = await runAgent({
  query: positional[0] || fixture.query,
  asset: flag("--asset", fixture.asset),
  scenario: flag("--scenario", "clean"),
  mode: has("--live") ? "live" : "mock",
  ledger,
  fixture,
});

if (has("--json")) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`Cubiczan Governed Market-Intelligence Agent  [mode: ${result.mode}]`);
  console.log(`Question: ${result.query}`);
  console.log("Subnets: " + result.subnetsUsed.map((s) => `${s.name} SN${s.netuid}${s.ok ? "" : " (FAILED: " + s.error + ")"}`).join(", "));
  console.log(`Evidence kept: ${result.evidence.length}, quarantined: ${result.quarantined.length}`);
  if (result.forecast?.available) console.log(`Forecast ${result.forecast.asset} ${result.forecast.horizon}: median move ${result.forecast.medianMovePct}%, 90% band width ${result.forecast.bandWidthPct}%`);
  console.log("\nGovernance gates:");
  for (const r of result.rules) console.log(`  [${r.status.padEnd(6)}] ${r.id}: ${r.detail}`);
  console.log(`\nDECISION: ${result.decision}`);
  if (result.released) {
    console.log("\nReleased brief:\n" + result.released.summary);
    for (const c of result.released.claims) console.log(`  - ${c.text} [${c.citations.join(", ")}]`);
    if (result.released.withheldClaims.length) console.log(`  (${result.released.withheldClaims.length} ungrounded claim(s) withheld)`);
    console.log("  " + result.released.disclaimer);
  } else {
    console.log("\nBrief withheld by governance.");
  }
  const v = result.audit.verification;
  console.log(`\nAudit ledger: ${v.ok ? "VERIFIED" : "FAILED"} (${v.entries} entries), head ${v.head}`);
}
