import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runAgent, loadFixture } from "./agent.js";
import { AuditLedger } from "./governance/ledger.js";

const PORT = Number(process.env.PORT || 8787);
const INDEX = fileURLToPath(new URL("../public/index.html", import.meta.url));
const ledger = new AuditLedger(); // shared in-memory chain across demo runs

function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  let data = "";
  for await (const chunk of req) { data += chunk; if (data.length > 20000) throw new Error("body too large"); }
  return data ? JSON.parse(data) : {};
}

export const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(readFileSync(INDEX));
    }
    if (req.method === "GET" && url.pathname === "/api/audit") {
      return json(res, 200, { entries: ledger.entries, verification: ledger.verify() });
    }
    if (req.method === "POST" && url.pathname === "/api/run") {
      const body = await readBody(req);
      const fixture = loadFixture();
      // Demo server always runs mock mode so judges need no subnet API keys.
      const result = await runAgent({
        query: typeof body.query === "string" && body.query.trim() ? body.query.trim() : fixture.query,
        asset: typeof body.asset === "string" && body.asset.trim() ? body.asset.trim().toUpperCase() : fixture.asset,
        scenario: ["clean", "unsupported", "advice", "injected"].includes(body.scenario) ? body.scenario : "clean",
        mode: "mock",
        ledger,
        fixture,
      });
      return json(res, 200, result);
    }
    json(res, 404, { error: "not found" });
  } catch (err) {
    json(res, 400, { error: err.message });
  }
});

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  server.listen(PORT, () => console.log(`Governed Market-Intelligence demo: http://localhost:${PORT}`));
}
