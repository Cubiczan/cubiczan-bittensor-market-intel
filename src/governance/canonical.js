import { createHash } from "node:crypto";

/** Deterministic JSON: object keys sorted recursively, arrays keep order. */
export function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalJson(value[k])).join(",") + "}";
}

export function sha256(input) {
  const data = typeof input === "string" ? input : canonicalJson(input);
  return createHash("sha256").update(data).digest("hex");
}
