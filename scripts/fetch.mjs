#!/usr/bin/env node
// Fetches the live API description into openapi.json and operations.json (no credentials needed).
// CLICKAMBASSADOR_BASE_URL overrides the host.
import { writeFileSync } from "node:fs";

const base = (process.env.CLICKAMBASSADOR_BASE_URL ?? "https://clickambassador.com").replace(/\/$/, "");
const headers = { accept: "application/json", "user-agent": "clickambassador-openapi-sync" };

for (const [path, file] of [["/api/v1/openapi.json", "openapi.json"], ["/api/v1/operations", "operations.json"]]) {
  const res = await fetch(base + path, { headers, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  const doc = await res.json(); // throws on anything that is not JSON, so a broken deploy never overwrites a snapshot
  writeFileSync(file, JSON.stringify(doc, null, 2) + "\n");
  console.log(`${file}: ${Object.keys(doc.paths ?? doc.data ?? {}).length} ${doc.paths ? "paths" : "operations"}`);
}
