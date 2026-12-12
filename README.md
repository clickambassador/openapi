# Click Ambassador API description

The canonical public copy of the [Click Ambassador](https://clickambassador.com) API description: every operation a
business or a creator can run, as an OpenAPI 3.1 document. The official SDKs, the CLI, the MCP server and the Postman
collection are generated from it.

| File | What it is |
| --- | --- |
| [`openapi.json`](openapi.json) | The OpenAPI 3.1 document, exactly as served at `https://clickambassador.com/api/v1/openapi.json` (pretty-printed) |
| [`openapi.yaml`](openapi.yaml) | The same document as YAML |
| [`operations.json`](operations.json) | The compact index served at `https://clickambassador.com/api/v1/operations`: id, audience, scope, method, path, flags |
| [`CHANGELOG.md`](CHANGELOG.md) | What changed between snapshots, with breaking changes called out |
| [`known-issues.json`](known-issues.json) | Defects in the live document that validation tolerates until the source is fixed |

This snapshot: API version **1.0.0**, 206 operations (112 for businesses, 79 for creators, 15 for both).

## Use it

```sh
# the latest snapshot
curl -fsSLO https://raw.githubusercontent.com/clickambassador/openapi/main/openapi.json

# a fixed snapshot (tags are UTC dates)
curl -fsSLO https://raw.githubusercontent.com/clickambassador/openapi/2026-12-12/openapi.json
```

Every snapshot is also a [GitHub Release](https://github.com/clickambassador/openapi/releases) with the three files
attached and a build-provenance attestation. Check that a file came from this repository's workflow:

```sh
gh release download 2026-12-12 --repo clickambassador/openapi --pattern openapi.json
gh attestation verify openapi.json --repo clickambassador/openapi
```

The live document needs no credentials either: `curl https://clickambassador.com/api/v1/openapi.json`.

## Reading the document

- **Two audiences.** `x-ca-audience` is `business` (organization tokens, `ca_org_...`), `creator` (personal creator
  tokens, `ca_cre_...`) or `any` (both; the `public.*` reads need no token at all). The first tag repeats the audience,
  the last tag is the area (`campaigns`, `payouts`, ...).
- **`operationId`** is the stable dot-case name (`campaigns.create`, `creator.publications.submit`). The MCP tool is the
  same name with dots as underscores.
- **`x-ca-scopes`** is the scope the token needs; the catalogue with descriptions is the top-level `x-ca-scopes`.
- **`x-ca-flags`**: `mutates`, `idempotent` (a blind retry is safe), `destructive`, `moneyMovement` (also needs
  `money:write` and counts against the token's daily cap).
- **`x-ca-dry-run: true`** means the operation takes `?dry_run=true`: it validates and answers as the real call would,
  with `X-Dry-Run: true`, changing nothing.
- Mutating operations take an `Idempotency-Key` header: the first result is replayed for 24 hours; the same key with a
  different request is a 409.
- Money is integer cents next to a currency. Errors are `{ "error": { "code", "message", "details"? } }` with one of
  `unauthorized`, `forbidden`, `not_found`, `invalid`, `conflict`, `rate_limited`, `unsupported`, `internal`.

Guides: https://clickambassador.com/developers. Reference: https://clickambassador.com/developers/api.

## Compare two snapshots

```sh
git clone https://github.com/clickambassador/openapi && cd openapi && npm ci

node scripts/diff.mjs 2026-12-12 main                 # two git revisions (tags, commits, branches)
node scripts/diff.mjs old/openapi.json openapi.json   # or two files
node scripts/diff.mjs 2026-12-12 main --json          # machine-readable
node scripts/diff.mjs 2026-12-12 main --fail-on-breaking   # exit code 1 when something breaks
```

It lists operations added, removed and changed, and marks as **breaking** what can stop an existing caller from working:

| Breaking | Not breaking |
| --- | --- |
| Operation removed, or moved to another method or path | Operation added |
| Input removed, renamed, newly required, retyped, or with a tighter limit or a shorter list of values | Optional input added, limit loosened, value added to an input |
| Output field removed, renamed, retyped, made nullable or no longer always present | Output field added |
| Scope or audience changed; an operation starts to move money; a scope removed | Summary or description reworded |

A value added to an output enum is listed under "Worth a look": it breaks only clients that reject unknown values.

## Validate

```sh
node scripts/validate.mjs          # the committed snapshot
node scripts/validate.mjs --all    # also fail on the known issues
node scripts/fetch.mjs && node scripts/render.mjs && node scripts/validate.mjs   # the live document
```

Two layers: the OpenAPI 3.1 schema ([`@seriousme/openapi-schema-validator`](https://github.com/seriousme/openapi-schema-validator)),
then the house rules in [`scripts/validate.mjs`](scripts/validate.mjs):

- every `operationId` is present, unique and dot-case;
- every operation has `x-ca-audience`, the four `x-ca-flags` (with `mutates` true exactly when the method is not GET), a
  summary, declared scopes, and path parameters that match its path;
- every operation has a 2xx response with a schema, and an error response;
- nothing is untyped: no parameter, request body, response or named schema contains a schema without a type;
- `x-ca-dry-run` agrees with the `dry_run` parameter;
- `operations.json` lists the same operations with the same method, path, audience and flags.

Missing descriptions and undeclared tags are warnings.

## How it stays current

| Workflow | When | What |
| --- | --- | --- |
| [`sync.yml`](.github/workflows/sync.yml) | Every 6 hours, and by hand | Fetches both documents. Unchanged: stops. Invalid: opens an issue and commits nothing. Otherwise commits them with the difference in the commit body, adds the CHANGELOG entry, tags the snapshot by date, opens an issue titled `BREAKING: ...` when something breaks, and starts the release |
| [`release.yml`](.github/workflows/release.yml) | On a snapshot tag | Attests the three files (`actions/attest-build-provenance`) and attaches them to a GitHub Release with the CHANGELOG entry as notes |
| [`ci.yml`](.github/workflows/ci.yml) | Push and pull request | Validation, tests of the validator and the diff, and a check that `openapi.yaml` matches `openapi.json` |

The documents are never edited here: a problem in them is fixed in the API and arrives with the next snapshot. Found
one? [Open an issue](https://github.com/clickambassador/openapi/issues).

## Versioning

`info.version` is the API's version. Snapshots are tagged by date, not by semver, because the document changes whenever
the API gains an operation. Operation ids, paths, parameter names and schema names are permanent once shipped: the API
adds, it does not rename. Each SDK states which snapshot it was generated from.

## Links

- Developers: https://clickambassador.com/developers
- Hosted MCP server: `https://clickambassador.com/api/mcp`
- SDKs, CLI and Postman collection: https://github.com/clickambassador
- Security: [SECURITY.md](SECURITY.md) (security@clickambassador.com)

MIT licensed. Copyright Click Ambassador.
