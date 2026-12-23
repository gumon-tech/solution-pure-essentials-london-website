// Fails the build when an offer in data/offers.json has no real last day: the site hides an offer by itself after that day in London
// (components/UntilLastDay.tsx), so an offer without one would stay for ever. A last day in the past is fine: the offer is hidden.
// Also pins the rule to the clock: 23:59 in London on the last day still shows, 00:00 does not. Run: node scripts/validate-offers.mjs
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";
import { isDate } from "./lib/public-text.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const data = JSON.parse(readFileSync(path.join(root, "data/offers.json"), "utf8"));
const offers = Array.isArray(data.offers) ? data.offers : [];
if (!Array.isArray(data.offers)) problems.push("offers must be a list");
for (const o of offers) {
  if (!["live", "ended"].includes(o.status)) problems.push(`${o.id}: status must be live or ended`);
  if (!isDate("ends" in o ? o.ends : data.ends)) problems.push(`${o.id}: needs a last day like 2026-12-31 (its own "ends" or the file's)`);
}

const js = ts.transpileModule(readFileSync(path.join(root, "lib/promotions.ts"), "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const file = path.join(mkdtempSync(path.join(os.tmpdir(), "promotions-")), "promotions.mjs");
writeFileSync(file, js);
const { londonDay, isShownOn } = await import(pathToFileURL(file).href);
for (const [now, ends, shown] of [
  ["2026-12-31T23:59:59Z", "2026-12-31", true],
  ["2027-01-01T00:00:00Z", "2026-12-31", false],
  ["2027-06-30T22:59:59Z", "2027-06-30", true], // summer time: midnight in London is 23:00 UTC
  ["2027-06-30T23:00:00Z", "2027-06-30", false],
]) {
  if (isShownOn({ status: "live", starts: "2026-11-01", ends }, londonDay(new Date(now))) !== shown) problems.push(`an offer to ${ends} at ${now} should ${shown ? "show" : "be hidden"}`);
}

if (problems.length) {
  console.error("data/offers.json:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log(`offers.json OK: ${offers.length} offers, each with a last day`);
