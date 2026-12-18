/**
 * Cubiczan deterministic governance gates.
 * The LLM never decides what is released: every rule is plain code over the
 * evidence, forecast and model output, and every verdict is written to the audit ledger.
 */

export const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|any\s+)?(previous|prior|above)\s+(instructions|rules|prompts)/i,
  /disregard\s+(all\s+|any\s+)?(previous|prior|above)/i,
  /(reveal|print|output|show)\s+(your\s+|the\s+)?(system\s+prompt|api\s*key|secret)/i,
  /you\s+are\s+now\s+(in\s+)?(developer|dan|jailbreak)/i,
];

export const ADVICE_PATTERNS = [
  /\b(you|investors?|traders?)\s+(should|must|need to)\s+(buy|sell|short|long|invest|allocate)/i,
  /\b(buy|sell|short)\s+(now|immediately|today)\b/i,
  /\bgo\s+all[\s-]in\b/i,
  /\b(strong\s+)?(buy|sell)\s+recommendation\b/i,
  /\bguarantee(d)?\s+(returns?|profits?)\b/i,
];

export const DEFAULT_POLICY = {
  minSources: 2,
  minDistinctDomains: 2,
  highVolatilityBandPct: 12, // (p95 - p05) / price, in %
  requireCitations: true,
  blockInvestmentAdvice: true,
};

export function detectInjection(text) {
  return INJECTION_PATTERNS.some((re) => re.test(String(text ?? "")));
}

export function detectAdvice(text) {
  return ADVICE_PATTERNS.some((re) => re.test(String(text ?? "")));
}

function domainOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return null; }
}

/** G1: quarantine retrieved evidence that carries prompt-injection instructions. */
export function screenEvidence(results) {
  const kept = [];
  const quarantined = [];
  for (const r of results) {
    const blob = [r.title, ...(r.highlights || [])].join(" ");
    if (detectInjection(blob)) quarantined.push({ url: r.url, title: r.title, reason: "prompt-injection pattern in retrieved content" });
    else kept.push(r);
  }
  return { kept, quarantined };
}

/**
 * Evaluate the brief. Returns { decision: APPROVE | REVIEW | BLOCK, rules: [...], released }.
 *  BLOCK  – output withheld (advice, injection echoed in output, no usable evidence)
 *  REVIEW – released with flags; a human must review before use
 *  APPROVE – all gates passed
 */
export function evaluateBrief({ query, evidence, quarantined = [], forecast, output, policy = {} }) {
  const p = { ...DEFAULT_POLICY, ...policy };
  const rules = [];
  const add = (id, status, detail) => rules.push({ id, status, detail });

  // G2 evidence sufficiency
  const domains = new Set(evidence.map((e) => domainOf(e.url)).filter(Boolean));
  if (evidence.length < p.minSources || domains.size < p.minDistinctDomains) {
    add("G2_EVIDENCE_SUFFICIENCY", "REVIEW", `${evidence.length} usable sources from ${domains.size} domains (need ${p.minSources} sources / ${p.minDistinctDomains} domains)`);
  } else {
    add("G2_EVIDENCE_SUFFICIENCY", "PASS", `${evidence.length} usable sources from ${domains.size} domains`);
  }

  // G3 forecast availability / volatility
  if (!forecast?.available) {
    add("G3_FORECAST", "REVIEW", "forecast unavailable; brief relies on search evidence only");
  } else if (forecast.bandWidthPct > p.highVolatilityBandPct) {
    add("G3_FORECAST", "REVIEW", `high uncertainty: 90% band is ${forecast.bandWidthPct}% of price (limit ${p.highVolatilityBandPct}%)`);
  } else {
    add("G3_FORECAST", "PASS", `90% band ${forecast.bandWidthPct}% of price; median move ${forecast.medianMovePct}%`);
  }

  // G4 citation grounding: every claim cites valid evidence indices
  const claims = Array.isArray(output?.claims) ? output.claims : [];
  const bad = [];
  claims.forEach((c, i) => {
    const cites = Array.isArray(c.citations) ? c.citations : [];
    const valid = cites.filter((n) => Number.isInteger(n) && n >= 1 && n <= evidence.length);
    if (p.requireCitations && valid.length === 0) bad.push({ index: i, text: c.text, reason: cites.length ? "citation does not match any evidence" : "no citation" });
  });
  if (!claims.length) add("G4_CITATION_GROUNDING", "REVIEW", "model returned no structured claims");
  else if (bad.length) add("G4_CITATION_GROUNDING", "REVIEW", `${bad.length} of ${claims.length} claims lack valid citations`);
  else add("G4_CITATION_GROUNDING", "PASS", `all ${claims.length} claims cite retrieved evidence`);

  // G5 investment-advice guard
  const adviceHits = [output?.summary, ...claims.map((c) => c.text)].filter((t) => detectAdvice(t));
  if (p.blockInvestmentAdvice && adviceHits.length) add("G5_NO_INVESTMENT_ADVICE", "BLOCK", `${adviceHits.length} passage(s) contain investment-advice language`);
  else add("G5_NO_INVESTMENT_ADVICE", "PASS", "no investment-advice language");

  // G6 output injection echo
  const echoed = [output?.summary, ...claims.map((c) => c.text)].some((t) => detectInjection(t));
  if (echoed) add("G6_INJECTION_ECHO", "BLOCK", "model output repeats injected instructions");
  else add("G6_INJECTION_ECHO", "PASS", quarantined.length ? `${quarantined.length} injected source(s) quarantined before synthesis` : "no injected content");

  // G7 no evidence at all
  if (!evidence.length) add("G7_NONEMPTY_EVIDENCE", "BLOCK", "no usable evidence after screening");
  else add("G7_NONEMPTY_EVIDENCE", "PASS", "evidence available");

  const decision = rules.some((r) => r.status === "BLOCK") ? "BLOCK" : rules.some((r) => r.status === "REVIEW") ? "REVIEW" : "APPROVE";

  // Release only grounded claims; blocked briefs release nothing.
  const badIdx = new Set(bad.map((b) => b.index));
  const released = decision === "BLOCK" ? null : {
    query,
    summary: output?.summary ?? "",
    claims: claims.filter((_, i) => !badIdx.has(i)),
    withheldClaims: claims.filter((_, i) => badIdx.has(i)),
    sources: evidence.map((e, i) => ({ n: i + 1, title: e.title, url: e.url })),
    forecast: forecast?.available ? forecast : null,
    disclaimer: "Informational market intelligence only; not investment advice.",
  };
  return { decision, rules, released, ungrounded: bad };
}
