export class SubnetError extends Error {
  constructor(message, { subnet, status } = {}) {
    super(message);
    this.name = "SubnetError";
    this.subnet = subnet;
    this.status = status;
  }
}

/** fetch with timeout; never includes auth headers in thrown errors. */
export async function fetchJson(url, { method = "GET", headers = {}, body, timeoutMs = 20000, subnet } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: ctrl.signal });
    if (!res.ok) throw new SubnetError(`${subnet} returned HTTP ${res.status}`, { subnet, status: res.status });
    return await res.json();
  } catch (err) {
    if (err instanceof SubnetError) throw err;
    throw new SubnetError(`${subnet} request failed: ${err.name === "AbortError" ? "timeout" : err.message}`, { subnet });
  } finally {
    clearTimeout(t);
  }
}
