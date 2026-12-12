#!/usr/bin/env node
// Compares two snapshots of the OpenAPI document and says what changed, and what of it breaks existing callers.
//
//   node scripts/diff.mjs <old> <new> [--json] [--fail-on-breaking]
//
// <old> and <new> are files, or git revisions of this repository (a tag such as 2026-12-12, a commit, HEAD~1):
// a revision reads openapi.json as it was there.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { deref, operations, readJson } from "./lib.mjs";

const BOUNDS = { minimum: 1, exclusiveMinimum: 1, minLength: 1, minItems: 1, maximum: -1, exclusiveMaximum: -1, maxLength: -1, maxItems: -1 };

/** One schema as a flat map: "data[].id" -> { type, required, nullable, enum, bounds }. */
function flatten(doc, schema, key, required, out, refs = []) {
  if (schema && typeof schema.$ref === "string") {
    if (refs.includes(schema.$ref)) return; // a recursive schema: described once
    refs = [...refs, schema.$ref];
    schema = deref(doc, schema);
  }
  if (!schema || typeof schema !== "object") return;
  let nullable = false;
  for (const union of ["anyOf", "oneOf"]) {
    if (!schema[union]) continue;
    const rest = schema[union].filter((s) => s.type !== "null");
    nullable = rest.length < schema[union].length;
    if (rest.length === 1) return flatten(doc, { ...rest[0], __nullable: nullable || schema.__nullable }, key, required, out, refs);
    out.set(key, { type: union, required, nullable, enum: null, bounds: {} });
    for (const [i, s] of rest.entries()) {
      const label = s.$ref?.split("/").pop() ?? deref(doc, s)?.properties?.type?.const ?? deref(doc, s)?.properties?.kind?.const ?? s.type ?? i;
      flatten(doc, s, `${key}(${label})`, required, out, refs);
    }
    return;
  }
  const types = [].concat(schema.type ?? (schema.enum || "const" in schema ? "enum" : "any"));
  nullable ||= Boolean(schema.__nullable) || types.includes("null");
  const type = types.filter((t) => t !== "null").sort().join("|") + (schema.format ? `<${schema.format}>` : "");
  const bounds = Object.fromEntries(Object.keys(BOUNDS).filter((b) => b in schema).map((b) => [b, schema[b]]));
  const values = schema.enum ?? ("const" in schema ? [schema.const] : null);
  out.set(key, { type, required, nullable, enum: values, bounds });
  for (const [name, s] of Object.entries(schema.properties ?? {}))
    flatten(doc, s, key ? `${key}.${name}` : name, (schema.required ?? []).includes(name), out, refs);
  if (schema.items) flatten(doc, schema.items, `${key}[]`, true, out, refs);
  if (schema.additionalProperties && typeof schema.additionalProperties === "object")
    flatten(doc, schema.additionalProperties, `${key}{}`, true, out, refs);
  for (const s of schema.allOf ?? []) flatten(doc, s, key, required, out, refs);
}

/** Everything a caller can send to an operation, and everything it can get back on success. */
function surface(doc, op) {
  const input = new Map();
  const output = new Map();
  for (const raw of op.parameters ?? []) {
    const p = deref(doc, raw);
    flatten(doc, p.schema, `${p.in}.${p.name}`, Boolean(p.required), input);
  }
  const body = deref(doc, op.requestBody)?.content?.["application/json"]?.schema;
  if (body) flatten(doc, body, "body", Boolean(deref(doc, op.requestBody).required), input);
  for (const [status, raw] of Object.entries(op.responses ?? {})) {
    if (!/^2/.test(status)) continue;
    for (const [type, media] of Object.entries(deref(doc, raw)?.content ?? {}))
      flatten(doc, media.schema, type === "application/json" ? status : `${status} ${type}`, true, output);
  }
  return { input, output };
}

/** Drops keys whose parent is in the list too: a removed object is reported once, not once per field. */
const roots = (keys) => keys.filter((k) => !keys.some((p) => p !== k && k.startsWith(p) && /^[.[{(]/.test(k.slice(p.length))));

function compare(side, before, after, report) {
  const input = side === "input";
  for (const key of roots([...before.keys()].filter((k) => !after.has(k))))
    report("breaking", `${side} \`${key}\` removed`);
  for (const key of roots([...after.keys()].filter((k) => !before.has(k)))) {
    const a = after.get(key);
    if (input && a.required) report("breaking", `new required input \`${key}\``);
    else report("added", `${side} \`${key}\` added${input ? " (optional)" : ""}`);
  }
  for (const [key, b] of before) {
    const a = after.get(key);
    if (!a) continue;
    if (a.type !== b.type) report("breaking", `${side} \`${key}\` changed type: ${b.type} → ${a.type}`);
    if (a.required !== b.required) {
      if (input) report(a.required ? "breaking" : "changed", `input \`${key}\` is now ${a.required ? "required" : "optional"}`);
      else report(a.required ? "changed" : "breaking", `output \`${key}\` is ${a.required ? "now always present" : "no longer always present"}`);
    }
    if (a.nullable !== b.nullable) {
      if (input) report(a.nullable ? "changed" : "breaking", `input \`${key}\` ${a.nullable ? "now accepts" : "no longer accepts"} null`);
      else report(a.nullable ? "breaking" : "changed", `output \`${key}\` ${a.nullable ? "can now be" : "is never"} null`);
    }
    const gone = (b.enum ?? []).filter((v) => !(a.enum ?? []).includes(v));
    const fresh = (a.enum ?? []).filter((v) => !(b.enum ?? []).includes(v));
    if (b.enum && !a.enum) report(input ? "changed" : "notable", `${side} \`${key}\` is no longer limited to a list of values`);
    else if (!b.enum && a.enum) report(input ? "breaking" : "changed", `${side} \`${key}\` is now limited to: ${a.enum.join(", ")}`);
    else {
      if (gone.length) report(input ? "breaking" : "changed", `${side} \`${key}\` lost value(s): ${gone.join(", ")}`);
      // A new value in an answer breaks only clients that reject unknown values, so it is called out but not breaking.
      if (fresh.length) report(input ? "added" : "notable", `${side} \`${key}\` gained value(s): ${fresh.join(", ")}`);
    }
    if (input)
      for (const [bound, direction] of Object.entries(BOUNDS)) {
        const [x, y] = [b.bounds[bound], a.bounds[bound]];
        if (x === y) continue;
        const tighter = y !== undefined && (x === undefined || (y - x) * direction > 0);
        report(tighter ? "breaking" : "changed", `input \`${key}\` ${bound}: ${x ?? "none"} → ${y ?? "none"}`);
      }
  }
}

/**
 * The difference between two documents.
 * Returns { breaking, notable, added, changed, removed: string[], operations: { added, removed, changed: string[] } }.
 */
export function diff(oldDoc, newDoc) {
  const result = { breaking: [], notable: [], added: [], changed: [], operations: { added: [], removed: [], changed: [] } };
  const before = new Map(operations(oldDoc).map((o) => [o.id, o]));
  const after = new Map(operations(newDoc).map((o) => [o.id, o]));

  for (const [id, o] of before)
    if (!after.has(id)) {
      result.operations.removed.push(id);
      result.breaking.push(`\`${id}\`: operation removed (${o.method.toUpperCase()} ${o.path})`);
    }
  for (const [id, o] of after)
    if (!before.has(id)) {
      result.operations.added.push(id);
      result.added.push(`\`${id}\`: new operation (${o.method.toUpperCase()} ${o.path}, ${o.op["x-ca-audience"]})`);
    }

  for (const [id, n] of after) {
    const o = before.get(id);
    if (!o) continue;
    const count = () => result.breaking.length + result.notable.length + result.added.length + result.changed.length;
    const start = count();
    const report = (level, text) => result[level].push(`\`${id}\`: ${text}`);
    if (o.method !== n.method || o.path !== n.path)
      report("breaking", `moved: ${o.method.toUpperCase()} ${o.path} → ${n.method.toUpperCase()} ${n.path}`);
    if (o.op["x-ca-audience"] !== n.op["x-ca-audience"])
      report("breaking", `audience: ${o.op["x-ca-audience"]} → ${n.op["x-ca-audience"]}`);
    const scopes = (op) => (op["x-ca-scopes"] ?? []).join(", ") || "none";
    if (scopes(o.op) !== scopes(n.op)) report("breaking", `scope: ${scopes(o.op)} → ${scopes(n.op)}`);
    for (const [flag, value] of Object.entries(n.op["x-ca-flags"] ?? {})) {
      const was = o.op["x-ca-flags"]?.[flag];
      if (was === value) continue;
      // Moving money starts to need money:write and counts against the daily cap.
      report(flag === "moneyMovement" && value ? "breaking" : "notable", `flag ${flag}: ${was} → ${value}`);
    }
    const [x, y] = [surface(oldDoc, o.op), surface(newDoc, n.op)];
    compare("input", x.input, y.input, report);
    compare("output", x.output, y.output, report);
    if (count() > start) result.operations.changed.push(id);
    else if (o.op.summary !== n.op.summary || o.op.description !== n.op.description) {
      result.operations.changed.push(id);
      result.changed.push(`\`${id}\`: summary or description reworded`);
    }
  }

  for (const scope of Object.keys(oldDoc["x-ca-scopes"] ?? {}))
    if (!newDoc["x-ca-scopes"]?.[scope]) result.breaking.push(`scope \`${scope}\` removed`);
  for (const scope of Object.keys(newDoc["x-ca-scopes"] ?? {}))
    if (!oldDoc["x-ca-scopes"]?.[scope]) result.added.push(`scope \`${scope}\` added`);
  if (oldDoc.info?.version !== newDoc.info?.version)
    result.changed.push(`API version: ${oldDoc.info?.version} → ${newDoc.info?.version}`);
  return result;
}

export const isEmpty = (d) => !d.breaking.length && !d.notable.length && !d.added.length && !d.changed.length;

/** A diff as Markdown: a one-line count, then one list per kind of change. */
export function toMarkdown(d) {
  if (isEmpty(d)) return "No change to operations, inputs or outputs.\n";
  const { added, removed, changed } = d.operations;
  const lines = [`${added.length} operation(s) added, ${removed.length} removed, ${changed.length} changed.`, ""];
  const section = (title, items) => items.length && lines.push(`### ${title}`, "", ...items.map((i) => `- ${i}`), "");
  section("Breaking", d.breaking);
  section("Worth a look", d.notable);
  section("Added", d.added);
  section("Changed", d.changed);
  return lines.join("\n");
}

function load(arg) {
  if (existsSync(arg)) return readJson(arg);
  try {
    return JSON.parse(execFileSync("git", ["show", `${arg}:openapi.json`], { encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] }));
  } catch {
    throw new Error(`"${arg}" is neither a file nor a git revision that has openapi.json`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const [a, b] = args.filter((x) => !x.startsWith("--"));
  if (!a || !b) {
    console.error("usage: node scripts/diff.mjs <old file or git revision> <new file or git revision> [--json] [--fail-on-breaking]");
    process.exit(2);
  }
  const d = diff(load(a), load(b));
  console.log(args.includes("--json") ? JSON.stringify(d, null, 2) : toMarkdown(d));
  if (args.includes("--fail-on-breaking") && d.breaking.length) process.exit(1);
}
