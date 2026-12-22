// Post-build: every "HH:MM to HH:MM" a visitor or a search engine can read in out/ is a time the data files hold. The shop system
// changes data/hours.json, so a page that still states other hours would contradict the hours table.
// Allowed: data/hours.json, the Bank Holidays row of lib/site.ts, data/closures.json, and text the shop itself wrote
// (notice, faq-extra, promotions). Run: node scripts/check-hours-everywhere.mjs [out-dir]
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const outDir = process.argv[2] ?? "out";
const RANGE = /\b\d{2}:\d{2} to \d{2}:\d{2}\b/g;
const json = (name) => JSON.parse(readFileSync(`data/${name}.json`, "utf8"));
const range = (h) => `${h.opens} to ${h.closes}`;

const bank = /days: "Bank Holidays", time: "([^"]+)"/.exec(readFileSync("lib/site.ts", "utf8"));
if (!bank) throw new Error("lib/site.ts: Bank Holidays row not found");
const allowed = new Set([
  bank[1],
  ...Object.values(json("hours").hours).filter(Boolean).map(range),
  ...json("closures").closures.filter((c) => c.hours).map((c) => range(c.hours)),
  ...["notice", "faq-extra", "promotions"].flatMap((n) => JSON.stringify(json(n)).match(RANGE) ?? []),
]);

let pages = 0;
let found = 0;
const wrong = [];
for (const file of readdirSync(outDir, { recursive: true }).map(String).filter((f) => f.endsWith(".html"))) {
  pages++;
  // Scripts repeat the page as React data; tags are kept so that meta descriptions count.
  const html = readFileSync(path.join(outDir, file), "utf8").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<!-- -->/g, "");
  for (const r of html.match(RANGE) ?? []) {
    found++;
    if (!allowed.has(r)) wrong.push(`${file}: "${r}"`);
  }
}
console.log(`hours: ${pages} pages, ${found} time ranges, allowed ${[...allowed].join(" | ")}`);
if (!pages || !found) wrong.push("no pages or no opening hours found");
if (wrong.length) {
  console.error("Hours that are not in the data files:\n- " + wrong.join("\n- "));
  process.exit(1);
}
