#!/usr/bin/env node
// Writes openapi.yaml from openapi.json. The JSON file is the source; never edit the YAML by hand.
import { writeFileSync } from "node:fs";
import { stringify } from "yaml";
import { readJson } from "./lib.mjs";

const header = "# Rendered from openapi.json by scripts/render.mjs. Do not edit.\n";
writeFileSync("openapi.yaml", header + stringify(readJson("openapi.json"), { lineWidth: 0 }));
