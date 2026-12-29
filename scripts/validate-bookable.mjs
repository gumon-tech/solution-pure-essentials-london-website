// Fails the build when data/bookable.json (which rows say "Book on WhatsApp") is malformed. Run: node scripts/validate-bookable.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(readFileSync(path.join(root, f), "utf8"));
const file = read("data/bookable.json");
const known = new Set(read("data/services.json").services.map((s) => s.slug));
const problems = [];
if (Object.keys(file).sort().join() !== "_about,ask_first,slugs") problems.push("keys must be _about, ask_first and slugs");
for (const k of ["ask_first", "slugs"]) {
  const list = Array.isArray(file[k]) ? file[k] : [];
  if (!Array.isArray(file[k]) || !list.length) problems.push(`${k} must be a list with at least one slug`);
  if (new Set(list).size !== list.length) problems.push(`${k}: a slug repeats`);
  for (const s of list) if (!known.has(s)) problems.push(`${k}: "${s}" is not a row of data/services.json`);
}
for (const s of file.slugs ?? []) if ((file.ask_first ?? []).includes(s)) problems.push(`"${s}" is in ask_first: it always says Ask`);
if (problems.length) {
  console.error("data/bookable.json has problems:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log(`bookable.json OK: ${file.slugs.length} rows say Book`);
