# HackQuest Submission Packet — 2026 Bittensor Global Hackathon (Track 3)

- **Hackathon URL:** https://www.hackquest.io/hackathons/2026-Bittensor-Global-Hackathon
- **Submission Deadline:** January 12, 2027
- **Team / Builder:** Shyam Desigan · Cubiczan LLC
- **Contact Email:** `sam@cubiczan.com`
- **Telegram Handle:** `@cubiczan`
- **Primary EVM USDC Payout Wallet:** `0x4c10043F68F7d9ADF6CeeCFD2A7eC82bB19C8937`

---

## Form Fields (Copy-Paste Ready)

### 1. Project Name / Title
```
Cubiczan Governed Market-Intelligence Agent
```

### 2. Tagline (One-Liner)
```
Multi-subnet Bittensor market research (Desearch SN22 + Synth SN50 + Chutes SN64) wrapped in deterministic governance gates and a tamper-evident SHA-256 audit ledger.
```

### 3. Selected Track
```
Track 3: Build with Bittensor Subnets
```
*(3 distinct subnets integrated = +6 multi-subnet bonus points)*

### 4. Project URL (Live Hosted Demo)
```
https://cubiczan-bittensor-market-intel.vercel.app
```

### 5. GitHub Repository URL (Open Source, MIT)
```
https://github.com/Cubiczan/cubiczan-bittensor-market-intel
```

### 6. Demo Video URL
```
https://github.com/Cubiczan/cubiczan-bittensor-market-intel/releases/download/v1.0.0/demo-pitch-video.mp4
```
*(Local path: `/workspace/hackathons/bittensor-2026/docs/demo-pitch-video.mp4`, 103s, 1080p H.264/AAC with neural narration and captions)*

### 7. Pitch Deck URL
```
https://github.com/Cubiczan/cubiczan-bittensor-market-intel/releases/download/v1.0.0/Cubiczan-Bittensor-Market-Intel-Deck.pdf
```
*(Local path: `/workspace/hackathons/bittensor-2026/docs/Cubiczan-Bittensor-Market-Intel-Deck.pdf`, 7 slides, 16:9 high-contrast PDF)*

### 8. Project Description
```
Cubiczan Governed Market-Intelligence Agent orchestrates three specialized Bittensor subnets—Desearch (SN22) for ranked web evidence retrieval, Synth (SN50) for probabilistic 24-hour price-forecast percentiles, and Chutes (SN64) for decentralized OpenAI-compatible LLM synthesis—inside a deterministic enterprise compliance and audit wrapper.

Decentralized AI subnets are powerful, but raw outputs are not self-auditing: retrieved pages can contain prompt-injection payloads, LLMs can hallucinate uncited claims, and market briefs can drift into unlicensed investment advice. Our agent keeps the release decision strictly out of the model's hands using seven plain-code governance gates (G1–G7):

- G1 Evidence Screen: quarantines retrieved sources containing prompt-injection patterns before they ever reach the LLM.
- G2 Evidence Sufficiency: requires at least 2 usable sources from 2 distinct domains (otherwise REVIEW).
- G3 Forecast Calibration: checks Synth SN50 percentile availability and flags >12% 90%-confidence band widths for REVIEW.
- G4 Citation Grounding: verifies every claim cites a retrieved source; withholds ungrounded claims and routes to REVIEW.
- G5 No Investment Advice: blocks buy/sell/guaranteed-return language (BLOCK).
- G6 Injection Echo: detects and blocks model outputs echoing injected instructions (BLOCK).
- G7 Non-Empty Evidence: blocks release if no usable evidence remains after screening (BLOCK).

Every pipeline step (request → subnet.desearch → governance.evidence_screen → subnet.synth → subnet.chutes → governance.verdict → receipt) is canonicalized and appended to an append-only SHA-256 hash-chained audit ledger with tamper detection and optional JSONL persistence. Built in pure Node.js 20+ with zero external npm dependencies, 14/14 passing automated tests, and a live interactive Vercel deployment where judges can test APPROVE, REVIEW, and BLOCK scenarios without needing API keys (plus --live mode for real SN22/SN50/SN64 keys).
```

### 9. Go-To-Market (GTM) Summary
```
Target ICP: Corporate finance, treasury, M&A, and strategy teams at mid-market and enterprise firms that need daily, cited market intelligence but are blocked by compliance from using unverified LLM chat wrappers.

Distribution & Commercialization: Distributed directly through Cubiczan LLC's existing governed-AI enterprise pipeline (alongside Cubiczan's Proof-of-Assay product line). Hybrid pricing combines a Team SaaS tier ($299/mo for the governed console, Slack/email digests, and JSONL audit exports), a usage-based metered API tier backed by Bittensor subnet capacity (leveraging subnet competition to beat monolithic API unit economics), and an Enterprise tier ($1,500+/mo for custom policy rules, SSO, and SOC2-ready ledger retention).

Post-Hackathon Roadmap: (1) Wire production SN22/SN50/SN64 live API keys with automated failover and cost telemetry; (2) integrate a 4th Bittensor subnet as an independent cross-check consensus verifier; (3) launch scheduled executive digests, signed PDF compliance exports, and optional on-chain Merkle root anchoring.
```

### 10. Pre-Existing Work Disclosure
```
The deterministic-governance and hash-chained audit-trail pattern builds on Cubiczan's existing governed-AI work (such as Proof-of-Assay). All Bittensor subnet integrations (Desearch SN22, Synth SN50, Chutes SN64), the market-intelligence pipeline, governance gates G1–G7, interactive web UI, serverless API, and test suite in this repository were built fresh for the 2026 Bittensor Global Hackathon.
```

### 11. Builder / Payout Metadata
- **Telegram:** `@cubiczan`
- **USDC Payout Wallet (EVM):** `0x4c10043F68F7d9ADF6CeeCFD2A7eC82bB19C8937`
- **Email:** `sam@cubiczan.com`
