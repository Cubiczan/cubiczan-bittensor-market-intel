# Cubiczan Governed Market-Intelligence Agent

**2026 Bittensor Global Hackathon — Track 3: Build with Bittensor Subnets ($3,000 USDC pool; up to +10 bonus points for multiple subnet integrations)**

A market-intelligence agent that orchestrates three Bittensor subnets and wraps every answer in Cubiczan's deterministic governance gates and a tamper-evident, hash-chained audit trail.

| Step | Subnet | Role |
| --- | --- | --- |
| 1. Retrieve evidence | **Desearch (SN22)** | AI web search returning ranked sources with matching passages |
| 2. Forecast | **Synth (SN50)** | Probabilistic price-forecast percentiles (median, 5th–95th band) |
| 3. Synthesize | **Chutes (SN64)** | Decentralized LLM inference (OpenAI-compatible) writes a cited brief |

Three distinct subnets = **+6 Track 3 bonus points** (2 → +3, 3 → +6, 4 → +8, 5+ → +10).

## Why governance

Subnet outputs are useful but not self-auditing: retrieved pages can carry prompt-injection text, an LLM can state claims no source supports, and a market brief can drift into investment advice. This agent keeps the release decision out of the model's hands. Plain code checks the evidence, forecast and draft, and records every step.

## Pipeline

1. **Desearch SN22** retrieves evidence for the question.
2. **G1 Evidence screen** quarantines retrieved sources whose title/passages contain prompt-injection patterns before they reach the LLM. The synthesis prompt also marks evidence as untrusted data.
3. **Synth SN50** returns forecast percentiles, reduced to a deterministic snapshot (median move %, 90% band width %).
4. **Chutes SN64** drafts a brief as JSON: a summary plus claims, each with evidence citation numbers.
5. **Governance gates** decide **APPROVE**, **REVIEW** or **BLOCK**:
   - **G2 Evidence sufficiency**: at least 2 usable sources from 2 distinct domains, otherwise REVIEW.
   - **G3 Forecast**: missing forecast or 90% band wider than 12% of price → REVIEW.
   - **G4 Citation grounding**: every claim must cite a retrieved evidence number. Ungrounded claims are withheld and the brief goes to REVIEW.
   - **G5 No investment advice**: buy/sell/"go all in"/guaranteed-return language → BLOCK.
   - **G6 Injection echo**: model output repeating injected instructions → BLOCK.
   - **G7 Non-empty evidence**: no usable evidence → BLOCK.
6. **Audit ledger**: an append-only SHA-256 hash chain (`request → subnet.desearch → governance.evidence_screen → subnet.synth → subnet.chutes → governance.verdict → receipt`). Each entry stores the payload hash, the previous hash and its own hash, so any edit, deletion or reordering is detected. Optional JSONL persistence lets runs chain across sessions.

A subnet failure (timeout, HTTP error, missing key) is caught, recorded in the ledger, and degrades to a conservative verdict instead of crashing.

## Quick start

Requires Node.js 20+ and no npm dependencies.

```bash
npm test                 # 14 tests
npm run demo             # clean scenario -> APPROVE
node src/cli.js --scenario unsupported   # -> REVIEW (ungrounded claims withheld)
node src/cli.js --scenario advice        # -> BLOCK
node src/cli.js --scenario injected      # -> BLOCK
node src/cli.js "Your market question" --asset BTC --json
node src/cli.js --ledger audit/ledger.jsonl   # persist the chain

npm start                # web demo at http://localhost:8787 (mock mode)
```

### Live mode (real subnet calls)

Set the keys as environment variables (never commit them) and add `--live`:

```bash
export DESEARCH_API_KEY=...   # Desearch Console
export SYNTH_API_KEY=...      # Synth Dashboard
export CHUTES_API_KEY=...     # Chutes; optional CHUTES_MODEL (default deepseek-ai/DeepSeek-V3)
node src/cli.js --live "What is the near-term outlook for US retail sales?" --asset SPY
```

The default **mock mode** replays recorded-style fixture responses (`fixtures/market-intel.json`) so judges can run everything without subnet keys. The fixture includes one injected source to show the quarantine step.

## Layout

```
src/agent.js                 pipeline orchestration
src/subnets/desearch.js      SN22 client (mock + live)
src/subnets/synth.js         SN50 client + forecast summary
src/subnets/chutes.js        SN64 client (mock + live)
src/governance/policy.js     deterministic gates G1–G7
src/governance/ledger.js     hash-chained audit ledger + verifier
src/governance/canonical.js  canonical JSON + SHA-256
src/cli.js, src/server.js    CLI and demo server
public/index.html            demo UI
fixtures/market-intel.json   mock subnet responses and scenarios
test/governed-agent.test.js  node:test suite
docs/SUBMISSION_PLAN.md      HackQuest submission plan
```

## Disclosure of pre-existing work

The deterministic-governance and hash-chained audit-trail approach builds on Cubiczan's existing governed-AI work (for example Proof-of-Assay). All Bittensor subnet integrations, the market-intelligence pipeline, the gates in this repository and the demo were built for this hackathon. This disclosure follows the hackathon rule on pre-existing projects.

## License

MIT
