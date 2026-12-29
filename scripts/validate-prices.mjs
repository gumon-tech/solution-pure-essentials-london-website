// Prices are written once, in data/services.json. Fails when a page's words or code type a price instead of a token
// ({{price:slug}}, {{from:...}}, {{price}} in a table: lib/price-text.ts), when a token names no live priced row, or when a price in the
// file is not a real amount. Exceptions: data/offers.json and data/promotions.json hold their own offer prices.
// Run: node scripts/validate-prices.mjs
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTs } from "./lib/load-ts.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { fillPrices, pounds } = await loadTs(path.join(root, "lib/price-text.ts"));
const problems = [];
const rows = JSON.parse(readFileSync(path.join(root, "data/services.json"), "utf8")).services;
const live = rows.filter((s) => s.status === "live");
for (const s of live) {
  if (s.price_gbp === null) continue;
  if (!(s.price_gbp > 0) || Math.abs(s.price_gbp * 100 - Math.round(s.price_gbp * 100)) > 1e-6) problems.push(`data/services.json ${s.slug}: ${s.price_gbp} is not a price in pounds and pence`);
}

const TYPED = /£\s?\d|\bGBP\s?\d|\b\d+\s?(?:pounds|GBP)\b/;
/** Every file under dir whose name ends with one of ext. */
const filesIn = (dir, ext) => (existsSync(path.join(root, dir)) ? readdirSync(path.join(root, dir), { recursive: true }).map(String).filter((f) => ext.some((e) => f.endsWith(e))).map((f) => path.join(dir, f)) : []);
// COPY-SOURCES.md records where the wording came from; no page reads it.
for (const f of filesIn("content", [".md"]).filter((f) => !f.endsWith("COPY-SOURCES.md"))) {
  const text = readFileSync(path.join(root, f), "utf8");
  text.split("\n").forEach((line, i) => {
    if (TYPED.test(line)) problems.push(`${f}:${i + 1}: a typed price: "${line.trim().slice(0, 80)}" (use a price token, see lib/price-text.ts)`);
  });
  try {
    const left = /\{\{(?:price|from)[^}]*\}\}/.exec(fillPrices(text, live));
    if (left) problems.push(`${f}: ${left[0]} is not a price token this site knows`);
  } catch (e) {
    problems.push(`${f}: ${e.message}`);
  }
}
for (const f of ["lib", "app", "components"].flatMap((d) => filesIn(d, [".ts", ".tsx"]))) {
  const code = readFileSync(path.join(root, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|\s)\/\/.*$/gm, "$1");
  code.split("\n").forEach((line, i) => {
    if (TYPED.test(line)) problems.push(`${f}:${i + 1}: a typed price: "${line.trim().slice(0, 80)}"`);
  });
}

// The rules themselves, on a small menu.
const menu = [
  { slug: "a", category: "x", price_gbp: 45, price_from: false },
  { slug: "b", category: "x", price_gbp: 1300, price_from: true },
  { slug: "c", category: "y", price_gbp: null, price_from: false },
  { slug: "d", category: "y", price_gbp: 59.5, price_from: false },
];
const same = (got, want) => got === want || problems.push(`self-test: got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
const throws = (md) => {
  try {
    fillPrices(md, menu);
  } catch {
    return;
  }
  problems.push(`self-test: ${md} should be refused`);
};
same(fillPrices("{{price:a}} {{price:b}} {{from:x}} {{from:y,b}}", menu), "£45 £1,300 £45 £59.50");
same(fillPrices("| B | 1 hr | {{price}} | b |\n| C | ask | {{price}} | c |", menu), "| B | 1 hr | From £1,300 | b |\n| C | ask | Ask for a quote | c |");
for (const md of ["{{price:gone}}", "{{price:c}}", "{{from:gone}}", "{{from:c}}", "| G | 1 hr | {{price}} | gone |"]) throws(md);
if (!TYPED.test("from £45") || !TYPED.test("| x | 1 hr | GBP 45 | y |") || TYPED.test("HIFU 45 min")) problems.push("self-test: typed prices");
same(pounds(80), "£80");

if (problems.length) {
  console.error("Prices:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log(`prices OK: ${live.filter((s) => s.price_gbp !== null).length} live prices, none typed elsewhere`);
