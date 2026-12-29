// Runs one of the site's small import-free .ts files in plain Node (scripts/validate-prices.mjs).
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

export async function loadTs(file) {
  const js = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  const out = path.join(mkdtempSync(path.join(os.tmpdir(), "load-ts-")), `${path.basename(file, ".ts")}.mjs`);
  writeFileSync(out, js);
  return import(pathToFileURL(out).href);
}
