import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { canonicalJson, sha256 } from "./canonical.js";

export const GENESIS_HASH = "0".repeat(64);

/**
 * Append-only, hash-chained audit ledger.
 * Each entry: { seq, ts, type, payload, payloadHash, prevHash, hash }
 * hash = sha256(canonical({ seq, ts, type, payloadHash, prevHash }))
 * Optional JSONL persistence for the CLI / demo server.
 */
export class AuditLedger {
  constructor({ file = null, clock = null } = {}) {
    this.file = file;
    this.clock = clock;
    this.entries = [];
    if (file && existsSync(file)) {
      const lines = readFileSync(file, "utf8").split("\n").filter(Boolean);
      this.entries = lines.map((l) => JSON.parse(l));
    }
  }

  get head() {
    return this.entries.length ? this.entries[this.entries.length - 1].hash : GENESIS_HASH;
  }

  append(type, payload) {
    // Store a snapshot so later mutation of the caller's object cannot alter the chain.
    payload = payload === undefined ? null : JSON.parse(JSON.stringify(payload));
    const seq = this.entries.length;
    const ts = this.clock ? this.clock(seq) : new Date().toISOString();
    const prevHash = this.head;
    const payloadHash = sha256(payload ?? null);
    const hash = sha256({ seq, ts, type, payloadHash, prevHash });
    const entry = { seq, ts, type, payload, payloadHash, prevHash, hash };
    this.entries.push(entry);
    if (this.file) {
      mkdirSync(dirname(this.file), { recursive: true });
      appendFileSync(this.file, canonicalJson(entry) + "\n");
    }
    return entry;
  }

  /** Verify the in-memory chain (or a provided array of entries). */
  static verify(entries) {
    let prev = GENESIS_HASH;
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (e.seq !== i) return { ok: false, at: i, reason: "sequence gap" };
      if (e.prevHash !== prev) return { ok: false, at: i, reason: "prevHash mismatch" };
      if (sha256(e.payload ?? null) !== e.payloadHash) return { ok: false, at: i, reason: "payload tampered" };
      const h = sha256({ seq: e.seq, ts: e.ts, type: e.type, payloadHash: e.payloadHash, prevHash: e.prevHash });
      if (h !== e.hash) return { ok: false, at: i, reason: "entry hash mismatch" };
      prev = e.hash;
    }
    return { ok: true, entries: entries.length, head: prev };
  }

  verify() {
    return AuditLedger.verify(this.entries);
  }
}
