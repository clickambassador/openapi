import assert from "node:assert/strict";
import { test } from "node:test";
import { readJson } from "../scripts/lib.mjs";
import { houseRules, validate } from "../scripts/validate.mjs";

const flags = { mutates: false, idempotent: true, destructive: false, moneyMovement: false };
const doc = (op = {}, path = "/api/v1/things/{id}") => ({
  openapi: "3.1.0",
  info: { title: "t", version: "1" },
  tags: [{ name: "business" }],
  "x-ca-scopes": { "things:read": {} },
  paths: {
    [path]: {
      get: {
        operationId: "things.get",
        summary: "Get a thing",
        description: "One thing.",
        tags: ["business"],
        "x-ca-audience": "business",
        "x-ca-scopes": ["things:read"],
        "x-ca-flags": flags,
        "x-ca-dry-run": false,
        parameters: [{ name: "id", in: "path", required: true, description: "The thing", schema: { type: "string" } }],
        responses: {
          200: { description: "ok", content: { "application/json": { schema: { type: "object", properties: { data: { type: "string" } } } } } },
          default: { description: "error", content: { "application/json": { schema: { type: "object" } } } },
        },
        ...op,
      },
    },
  },
});
const rules = (d) => houseRules(d).filter((f) => f.level === "error").map((f) => f.rule);

test("a well-formed operation passes", async () => {
  assert.deepEqual(await validate(doc()), []);
});

test("each house rule catches its defect", () => {
  assert.deepEqual(rules(doc({ "x-ca-audience": undefined })), ["audience"]);
  assert.deepEqual(rules(doc({ operationId: "ThingsGet" })), ["operation-id-format"]);
  assert.deepEqual(rules(doc({ "x-ca-flags": { ...flags, mutates: true } })), ["flags-mutates"]);
  assert.deepEqual(rules(doc({ "x-ca-scopes": ["nope:read"] })), ["scope-declared"]);
  assert.deepEqual(rules(doc({ parameters: [] })), ["path-params"]);
  assert.deepEqual(rules(doc({ "x-ca-dry-run": true })), ["dry-run"]);
  assert.deepEqual(rules(doc({ responses: { default: { description: "e" } } })), ["success-response"]);
  assert.deepEqual(rules(doc({ responses: { 200: { description: "ok" }, default: {} } })), ["success-response"]);
  const untyped = { 200: { description: "ok", content: { "application/json": { schema: { type: "object", properties: { data: {} } } } } }, default: {} };
  assert.deepEqual(rules(doc({ responses: untyped })), ["untyped"]);
});

test("duplicate operation ids are an error", () => {
  const d = doc();
  d.paths["/api/v1/other/{id}"] = structuredClone(d.paths["/api/v1/things/{id}"]);
  assert.deepEqual(rules(d), ["operation-id-unique"]);
});

test("the index must list the same operations", () => {
  const found = houseRules(doc(), { data: [{ id: "things.list" }] }).filter((f) => f.rule === "index");
  assert.equal(found.length, 2);
});

test("the committed snapshot is valid OpenAPI 3.1 and has no error outside known-issues.json", async () => {
  const known = readJson("known-issues.json").issues;
  const found = await validate(readJson("openapi.json"), readJson("operations.json"));
  const fresh = found.filter((f) => f.level === "error" && !known.includes(`${f.rule} ${f.where}`));
  assert.deepEqual(fresh, []);
});
