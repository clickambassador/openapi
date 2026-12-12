// Shared helpers: read a document, walk its operations, resolve $refs.
import { readFileSync } from "node:fs";

export const METHODS = ["get", "post", "put", "patch", "delete"];
export const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

/** Every operation of an OpenAPI document as { id, method, path, op }. */
export function operations(doc) {
  const out = [];
  for (const [path, item] of Object.entries(doc.paths ?? {}))
    for (const method of METHODS)
      if (item[method]) out.push({ id: item[method].operationId, method, path, op: item[method] });
  return out;
}

/** Follow local "#/..." references until the node is not a reference. */
export function deref(doc, node) {
  const seen = new Set();
  while (node && typeof node === "object" && typeof node.$ref === "string") {
    if (seen.has(node.$ref)) return {};
    seen.add(node.$ref);
    node = node.$ref
      .slice(2)
      .split("/")
      .reduce((n, key) => n?.[key.replace(/~1/g, "/").replace(/~0/g, "~")], doc);
  }
  return node;
}

/** Parameters, request body schema and success responses of one operation, dereferenced one level. */
export function shape(doc, op) {
  const params = (op.parameters ?? []).map((p) => deref(doc, p));
  const body = deref(doc, op.requestBody);
  const responses = Object.entries(op.responses ?? {}).map(([status, r]) => [status, deref(doc, r)]);
  return { params, body, responses };
}
