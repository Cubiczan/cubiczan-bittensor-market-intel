# 2026 Bittensor Global Hackathon: Submission Plan

- **Official page:** https://www.hackquest.io/hackathons/2026-Bittensor-Global-Hackathon
- **Host:** Federation (platform: HackQuest)
- **Deadline:** submission window closes **Jan 19, 2027, 15:59 UTC+8 = Jan 19, 2027, 2:59 AM ET**. The rules also say team rosters lock at **Jan 19, 2027, 11:59 PM UTC+8 = 10:59 AM ET**, which is later. Aim to submit by **Jan 18, 2027**.
- **Reward announcement:** Jan 23, 2027, 15:59 UTC+8 (2:59 AM ET)
- **Prize pool:** $17,000 USDC total. Payouts go by on-chain USDC within 30 days of the announcement, subject to KYC/sanctions checks, so a USDC wallet address will be needed.

## Track recommendation: Track 3, Build with Bittensor Subnets

| Track | Pool | Split | Fit for this entry |
| --- | --- | --- | --- |
| Track 1: Build a Subnet | $11,000 | 1st $7,000 / 2nd $2,000 / 3rd $1,000 + 10 × $100 community; top 3 get Bitstarter incubation fast-track | Poor. Needs a new subnet with an incentive mechanism (30% of judging) deployed on Bittensor **testnet** with a NetUID. Largest pool, but the most work and the most subnet-native competition. |
| Track 2: Developer Tools & Infrastructure | $3,000 | 1st $1,500 / 2nd $1,000 + 5 × $100 community | Weak. Judged on value to Bittensor developers (utility 25%, DX 15%, interoperability 15%). An end-user intelligence agent is not a developer tool. |
| **Track 3: Build with Bittensor Subnets** | **$3,000** | **1st $1,500 / 2nd $1,000 + 5 × $100 community** | **Best.** Named categories include "AI agents powered by Bittensor subnets", "Products combining multiple subnet capabilities" and "Financial or analytics products using subnet outputs". **Bonus up to +10** for multiple distinct subnet integrations (3 subnets = +6; max score 110). |

**Recommendation:** Track 3. Tracks 2 and 3 have the same prize structure, and Track 3 matches the product directly and adds the multi-subnet bonus. Track 1's larger pool does not offset the testnet-subnet build and its incentive-mechanism weighting. If Shyam wants to chase Track 1 later, that would be a separate project.

### Track 3 judging criteria (from the HackQuest page)
- Product relevance and utility (20%)
- Effective use of Bittensor subnets (20%)
- Creativity and innovation (15%)
- Technical execution and reliability (15%)
- Product design and UX (10%)
- Competitive advantage (10%)
- Growth and commercialization potential (10%)
- Bonus: 2 subnets +3, 3 subnets +6, 4 subnets +8, 5+ subnets +10. Each integration must be functional, demonstrable and meaningful.

## Submission requirements (HackQuest page)
1. **Project Overview & Track Selection**: project name, concise description, selected track.
2. **GitHub Repository & Working Prototype**: an **open-source repository** with clear setup instructions and technical documentation, plus a functional prototype or PoC.
3. **Demo Video**: a demo video or live product walkthrough showing core functionality.
4. **Testnet Deployment**: Track 1 only (not needed for Track 3).
5. **Short Pitch**: a brief pitch deck or written summary explaining go-to-market strategy.

**Rules to note:** teams of 1–5, one team and one project per participant, open worldwide to builders 18+. Pre-existing projects are allowed only if disclosed in the README and on the submission form, and judges score only new work. The README includes that disclosure.

## Registration / submission status
- HackQuest registration and submission need a signed-in HackQuest account in a browser. **Not done yet.**
- **Public GitHub repo: NOT created.** It needs Shyam's explicit OK before the code is pushed publicly.
- Nothing has been posted, submitted or registered.

## Draft submission text
**Project name:** Cubiczan Governed Market-Intelligence Agent
**Track:** Track 3: Build with Bittensor Subnets
**Description (draft):** A governed market-intelligence agent that combines Desearch (SN22) evidence retrieval, Synth (SN50) probabilistic forecasts and Chutes (SN64) LLM synthesis. Deterministic governance gates quarantine injected sources, withhold uncited claims, block investment-advice language, and return APPROVE, REVIEW or BLOCK. Every step is written to a SHA-256 hash-chained audit ledger that anyone can verify. The result is subnet-powered research that finance and operations teams can audit.

## Work remaining before submission
1. Get Shyam's OK to publish, then push to a public Cubiczan GitHub repo (MIT license, README as above).
2. Get free or trial API keys for Desearch, Synth and Chutes. Run `--live` and record real responses, and optionally refresh the fixtures from real responses (with no keys committed).
3. Consider a 4th meaningful subnet (for example a second inference subnet used as a cross-check/consensus reviewer) to reach +8 bonus. Only add it if it is genuinely functional.
4. Deploy the demo publicly (AWS, per Shyam's hosting preference) or provide a short screen recording.
5. Record the demo video: problem → three-subnet pipeline → clean APPROVE → REVIEW with withheld claims → BLOCK on advice/injection → audit verification and tamper detection.
6. Write the short pitch / GTM summary (target users: finance, treasury and strategy teams that need auditable AI research; Cubiczan governed-AI positioning).
7. Register on HackQuest and submit the four Track 3 deliverables before Jan 18, 2027.
