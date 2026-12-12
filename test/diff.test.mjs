import assert from "node:assert/strict";
import { test } from "node:test";
import { diff, isEmpty, toMarkdown } from "../scripts/diff.mjs";

const flags = { mutates: true, idempotent: false, destructive: false, moneyMovement: false };
const base = () => ({
  openapi: "3.1.0",
  info: { version: "1.0.0" },
  "x-ca-scopes": { "things:write": {} },
  components: {
    schemas: {
      Thing: {
        type: "object",
        required: ["id", "status"],
        properties: {
          id: { type: "string", format: "uuid" },
          status: { type: "string", enum: ["draft", "live"] },
          note: { anyOf: [{ type: "string" }, { type: "null" }] },
          parent: { $ref: "#/components/schemas/Thing" },
        },
      },
    },
  },
  paths: {
    "/api/v1/things": {
      post: {
        operationId: "things.create",
        "x-ca-audience": "business",
        "x-ca-scopes": ["things:write"],
        "x-ca-flags": flags,
        parameters: [{ name: "limit", in: "query", required: false, schema: { type: "integer", maximum: 100 } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: { name: { type: "string", maxLength: 80 }, kind: { type: "string", enum: ["a", "b"] } },
              },
            },
          },
        },
        responses: {
          201: {
            content: {
              "application/json": {
                schema: { type: "object", required: ["data"], properties: { data: { $ref: "#/components/schemas/Thing" } } },
              },
            },
          },
        },
      },
    },
  },
});
const op = (doc) => doc.paths["/api/v1/things"].post;
const body = (doc) => op(doc).requestBody.content["application/json"].schema;
const changed = (edit) => {
  const next = base();
  edit(next);
  return diff(base(), next);
};
const breaks = (edit, pattern) => {
  const d = changed(edit);
  assert.equal(d.breaking.length, 1, JSON.stringify(d));
  assert.match(d.breaking[0], pattern);
};
const safe = (edit) => assert.deepEqual(changed(edit).breaking, []);

test("identical documents have no difference, recursive schemas included", () => {
  assert.ok(isEmpty(diff(base(), base())));
  assert.match(toMarkdown(diff(base(), base())), /No change/);
});

test("breaking: removed operation, moved operation, new scope, money flag", () => {
  breaks((d) => delete d.paths["/api/v1/things"], /operation removed/);
  breaks((d) => { d.paths["/api/v1/items"] = d.paths["/api/v1/things"]; delete d.paths["/api/v1/things"]; }, /moved/);
  breaks((d) => (op(d)["x-ca-scopes"] = ["things:admin"]), /scope/);
  breaks((d) => (op(d)["x-ca-flags"] = { ...flags, moneyMovement: true }), /moneyMovement/);
});

test("breaking inputs: new required, removed, tightened", () => {
  breaks((d) => { body(d).properties.size = { type: "integer" }; body(d).required.push("size"); }, /new required input `body.size`/);
  breaks((d) => body(d).required.push("kind"), /`body.kind` is now required/);
  breaks((d) => delete body(d).properties.kind, /`body.kind` removed/);
  breaks((d) => (body(d).properties.name.type = "integer"), /changed type/);
  breaks((d) => (body(d).properties.kind.enum = ["a"]), /lost value/);
  breaks((d) => (body(d).properties.name.maxLength = 40), /maxLength: 80 → 40/);
  breaks((d) => (op(d).parameters[0].schema.maximum = 50), /maximum: 100 → 50/);
  breaks((d) => (op(d).parameters[0].required = true), /`query.limit` is now required/);
});

test("breaking outputs: removed or renamed field, nullable, optional, type", () => {
  const thing = (d) => d.components.schemas.Thing;
  breaks((d) => delete thing(d).properties.status, /output `201.data.status` removed/);
  breaks((d) => (thing(d).required = ["id"]), /no longer always present/);
  breaks((d) => (thing(d).properties.id = { type: ["string", "null"], format: "uuid" }), /can now be null/);
  breaks((d) => (thing(d).properties.id = { type: "integer" }), /changed type/);
  const renamed = changed((d) => { thing(d).properties.remark = thing(d).properties.note; delete thing(d).properties.note; });
  assert.equal(renamed.breaking.length, 1);
  assert.equal(renamed.added.length, 1);
});

test("not breaking: additions and loosening", () => {
  safe((d) => (body(d).properties.size = { type: "integer" }));
  safe((d) => (body(d).required = []));
  safe((d) => body(d).properties.kind.enum.push("c"));
  safe((d) => (body(d).properties.name.maxLength = 200));
  safe((d) => (d.components.schemas.Thing.properties.extra = { type: "string" }));
  safe((d) => (d.paths["/api/v1/other"] = { get: { ...op(d), operationId: "other.list", requestBody: undefined } }));
  const widened = changed((d) => d.components.schemas.Thing.properties.status.enum.push("archived"));
  assert.deepEqual(widened.breaking, []);
  assert.equal(widened.notable.length, 1); // strict clients may reject a value they do not know
});

test("a removed object is reported once, not once per field", () => {
  const d = changed((doc) => delete op(doc).requestBody);
  assert.equal(d.breaking.length, 1);
  assert.match(d.breaking[0], /`body` removed/);
});
