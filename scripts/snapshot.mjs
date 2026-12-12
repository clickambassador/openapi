#!/usr/bin/env node
// Run by the sync workflow after a fetch that changed something: compares the working tree with the last commit,
// adds an entry to CHANGELOG.md and writes what the workflow needs next into .snapshot/
// (tag, commit-message.txt, breaking.md when something breaks).
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { diff, toMarkdown } from "./diff.mjs";
import { readJson } from "./lib.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 << 20 }).trim();

const d = diff(JSON.parse(git("show", "HEAD:openapi.json")), readJson("openapi.json"));
const summary = toMarkdown(d);

// One tag per snapshot: the UTC date, then .2, .3 for further snapshots on the same day.
const day = new Date().toISOString().slice(0, 10);
const taken = git("tag", "--list", `${day}*`).split("\n").filter(Boolean);
const tag = taken.length ? `${day}.${taken.length + 1}` : day;

const marker = "<!-- snapshots -->";
const changelog = readFileSync("CHANGELOG.md", "utf8");
if (!changelog.includes(marker)) throw new Error(`CHANGELOG.md has no ${marker} line`);
const title = d.breaking.length ? `## ${tag} (breaking)` : `## ${tag}`;
writeFileSync("CHANGELOG.md", changelog.replace(marker, `${marker}\n\n${title}\n\n${summary.trimEnd()}`));

const { added, removed, changed } = d.operations;
const subject = `Snapshot ${tag}: ${added.length} added, ${removed.length} removed, ${changed.length} changed${d.breaking.length ? " (BREAKING)" : ""}`;
mkdirSync(".snapshot", { recursive: true });
writeFileSync(".snapshot/tag", tag);
writeFileSync(".snapshot/commit-message.txt", `${subject}\n\n${summary.replace(/^### /gm, "").replace(/`/g, "")}`);
if (d.breaking.length)
  writeFileSync(
    ".snapshot/breaking.md",
    [
      `The live API description changed in a way that breaks existing callers. Snapshot \`${tag}\`.`,
      "",
      ...d.breaking.map((b) => `- ${b}`),
      "",
      "SDKs, the CLI and the MCP server are generated from this document: check each before it picks the snapshot up.",
      `Full difference: \`node scripts/diff.mjs ${tag}~1 ${tag}\`.`,
    ].join("\n") + "\n",
  );
console.log(subject);
