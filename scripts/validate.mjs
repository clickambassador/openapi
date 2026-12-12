#!/usr/bin/env node
// Validates openapi.json against the OpenAPI 3.1 schema and the house rules, and checks it against operations.json.
// Usage: node scripts/validate.mjs [openapi.json] [operations.json] [--json] [--all]
// Exit code 1 on any error that is not listed in known-issues.json (defects already reported to the API's owners:
// they are printed, and anything new still fails). --all ignores that list.
import { Validator } from "@seriousme/openapi-schema-validator";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { deref, operations, readJson, shape } from "./lib.mjs";

const ID = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;
const AUDIENCES = ["business", "creator", "any"];
const FLAGS = ["mutates", "idempotent", "destructive", "moneyMovement"];
const TYPED = ["type", "$ref", "anyOf", "oneOf", "allOf", "enum", "const"];

/** Calls visit(schema, where) for a schema and everything nested in it. Does not follow $ref (components are walked once). */
function walk(schema, where, visit) {
  if (schema === true || schema === false || schema == null) return visit(schema, where);
  visit(schema, where);
  for (const [name, s] of Object.entries(schema.properties ?? {})) walk(s, `${where}.${name}`, visit);
  if (schema.items !== undefined) walk(schema.items, `${where}[]`, visit);
  if (typeof schema.additionalProperties === "object") walk(schema.additionalProperties, `${where}{}`, visit);
  for (const key of ["anyOf", "oneOf", "allOf"])
    (schema[key] ?? []).forEach((s, i) => walk(s, `${where}(${key} ${i})`, visit));
}

const untyped = (s) => s === true || s == null || (typeof s === "object" && !TYPED.some((k) => k in s));

/** The house rules. Returns [{ level: "error" | "warning", rule, where, message }]. */
export function houseRules(doc, index) {
  const found = [];
  const add = (level, rule, where, message) => found.push({ level, rule, where, message });
  const ops = operations(doc);
  const tags = new Set((doc.tags ?? []).map((t) => t.name));
  const scopes = doc["x-ca-scopes"] ?? {};

  const seen = new Map();
  for (const { id, method, path, op } of ops) {
    const at = id ?? `${method.toUpperCase()} ${path}`;
    if (!id) add("error", "operation-id", at, "no operationId");
    else if (seen.has(id)) add("error", "operation-id-unique", at, `also used by ${seen.get(id)}`);
    else if (!ID.test(id)) add("error", "operation-id-format", at, "not dot-case resource.verb");
    seen.set(id, `${method.toUpperCase()} ${path}`);

    if (!AUDIENCES.includes(op["x-ca-audience"])) add("error", "audience", at, "x-ca-audience must be business, creator or any");
    const flags = op["x-ca-flags"];
    if (!flags || FLAGS.some((f) => typeof flags[f] !== "boolean")) add("error", "flags", at, `x-ca-flags needs booleans: ${FLAGS.join(", ")}`);
    else if (flags.mutates !== (method !== "get")) add("error", "flags-mutates", at, `mutates=${flags.mutates} on ${method.toUpperCase()}`);
    if (!op.summary) add("error", "summary", at, "no summary");
    if (!op.description) add("warning", "description", at, "no description");
    for (const tag of op.tags ?? []) if (!tags.has(tag)) add("warning", "tag-declared", at, `tag "${tag}" is not in the top-level tags`);
    for (const scope of op["x-ca-scopes"] ?? []) if (!scopes[scope]) add("error", "scope-declared", at, `scope "${scope}" is not in x-ca-scopes`);

    const { params, body, responses } = shape(doc, op);
    const inPath = [...path.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
    const declared = params.filter((p) => p.in === "path").map((p) => p.name);
    for (const name of inPath) if (!declared.includes(name)) add("error", "path-params", at, `{${name}} has no path parameter`);
    for (const name of declared) if (!inPath.includes(name)) add("error", "path-params", at, `path parameter "${name}" is not in the path`);
    const dry = params.some((p) => p.in === "query" && p.name === "dry_run");
    if (Boolean(op["x-ca-dry-run"]) !== dry) add("error", "dry-run", at, "x-ca-dry-run and the dry_run parameter disagree");
    const idem = params.some((p) => p.in === "header" && p.name === "Idempotency-Key");
    if (method !== "get" && !idem) add("warning", "idempotency-key", at, "mutating operation does not list the Idempotency-Key header");

    for (const p of params) {
      if (untyped(p.schema)) add("error", "untyped", `${at} ${p.in}.${p.name}`, "parameter has no type");
      else walk(p.schema, `${at} ${p.in}.${p.name}`, (s, w) => untyped(s) && add("error", "untyped", w, "schema has no type"));
      if (!p.description && !deref(doc, p.schema)?.description) add("warning", "parameter-description", `${at} ${p.in}.${p.name}`, "no description");
    }
    if (op.requestBody) {
      const schema = body?.content?.["application/json"]?.schema;
      if (!schema) add("error", "untyped", `${at} body`, "request body has no application/json schema");
      else walk(schema, `${at} body`, (s, w) => untyped(s) && add("error", "untyped", w, "schema has no type"));
      if (method === "get") add("error", "get-body", at, "GET with a request body");
    }

    const ok = responses.filter(([status]) => /^2\d\d$/.test(status));
    if (!ok.length) add("error", "success-response", at, "no 2xx response");
    for (const [status, r] of ok) {
      const content = Object.entries(r?.content ?? {});
      if (!content.length) add("error", "success-response", `${at} ${status}`, "2xx response has no content");
      for (const [type, media] of content) {
        if (!media.schema) add("error", "untyped", `${at} ${status} ${type}`, "response has no schema");
        else walk(media.schema, `${at} ${status}`, (s, w) => untyped(s) && add("error", "untyped", w, "schema has no type"));
        const top = deref(doc, media.schema);
        if (type === "application/json" && top?.type === "object" && !top.properties?.data)
          add("warning", "envelope", `${at} ${status}`, "success body has no top-level data");
      }
    }
    if (!responses.some(([status]) => status === "default" || /^[45]/.test(status))) add("error", "error-response", at, "no error response");
  }

  for (const [name, schema] of Object.entries(doc.components?.schemas ?? {})) {
    if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) add("warning", "schema-name", name, "component schema name is not PascalCase");
    walk(schema, name, (s, w) => untyped(s) && add("error", "untyped", w, "schema has no type"));
  }
  const used = JSON.stringify(doc).match(/#\/components\/schemas\/[^"]+/g) ?? [];
  for (const name of Object.keys(doc.components?.schemas ?? {}))
    if (!used.includes(`#/components/schemas/${name}`)) add("warning", "schema-unused", name, "component schema is never referenced");

  if (index) {
    const byId = new Map((index.data ?? []).map((e) => [e.id, e]));
    for (const { id, method, path, op } of ops) {
      const e = byId.get(id);
      if (!e) { add("error", "index", id, "in openapi.json but not in operations.json"); continue; }
      byId.delete(id);
      const same = e.method === method.toUpperCase() && e.path === path && e.audience === op["x-ca-audience"] &&
        JSON.stringify(e.flags) === JSON.stringify(op["x-ca-flags"]) && Boolean(e.dryRun) === Boolean(op["x-ca-dry-run"]);
      if (!same) add("error", "index", id, "operations.json disagrees with openapi.json (method, path, audience, flags or dryRun)");
    }
    for (const id of byId.keys()) add("error", "index", id, "in operations.json but not in openapi.json");
  }
  return found;
}

export async function validate(doc, index) {
  const result = await new Validator().validate(structuredClone(doc));
  const found = [];
  if (!result.valid)
    for (const e of [].concat(result.errors ?? []))
      found.push({ level: "error", rule: "openapi-3.1", where: e.instancePath ?? "", message: e.message ?? String(e) });
  if (!String(doc.openapi).startsWith("3.1")) found.push({ level: "error", rule: "openapi-3.1", where: "openapi", message: `expected 3.1.x, got ${doc.openapi}` });
  return found.concat(houseRules(doc, index));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const files = args.filter((a) => !a.startsWith("--"));
  const found = await validate(readJson(files[0] ?? "openapi.json"), readJson(files[1] ?? "operations.json"));
  const known = !args.includes("--all") && existsSync("known-issues.json") ? readJson("known-issues.json").issues : [];
  for (const f of found) if (f.level === "error" && known.includes(`${f.rule} ${f.where}`)) f.level = "known";
  const errors = found.filter((f) => f.level === "error");
  if (args.includes("--json")) console.log(JSON.stringify(found, null, 2));
  else {
    for (const [rule, list] of Map.groupBy(found, (f) => `${f.level} ${f.rule}`)) {
      console.log(`${rule} (${list.length})`);
      for (const f of list) console.log(`  ${f.where}: ${f.message}`);
    }
    const count = (level) => found.filter((f) => f.level === level).length;
    console.log(`${errors.length} error(s), ${count("known")} known issue(s), ${count("warning")} warning(s)`);
  }
  process.exit(errors.length ? 1 : 0);
}
