// Post-build: booking goes to WhatsApp (the clinic's order, 2026-12-22). Run: node scripts/check-booking-buttons.mjs [out-dir]
//   - a service button says "Ask on WhatsApp" for injections, fillers, IV, PRP and mesotherapy, "Book on WhatsApp" for the rest
//   - the retired /book-online/ is still served, is noindex, is not in the sitemap, and nothing on the site links to it
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const out = process.argv[2] ?? "out";
const ASK = /inject|filler|profhilo|restylane|\bprp\b|platelet|\biv\b|mesotherapy|\blip \(|cheeks, jaw/i;
const problems = [];
let ask = 0;
let book = 0;
for (const file of readdirSync(out, { recursive: true }).map(String).filter((f) => f.endsWith(".html"))) {
  const html = readFileSync(path.join(out, file), "utf8").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<!-- -->/g, "");
  if (/href="[^"]*\/book-online/.test(html) && !html.includes("pweb-redirect-stub")) problems.push(`${file}: links to /book-online/`);
  if (/>\s*(Book Online|Message Us on WhatsApp)\s*</.test(html)) problems.push(`${file}: an old button name is still shown`);
  for (const [, label, name, text] of html.matchAll(/<a [^>]*aria-label="((?:Ask|Book) on WhatsApp): ([^"]+)"[^>]*>([^<]*)<\/a>/g)) {
    if (text.trim() !== label) problems.push(`${file}: ${name}: shows "${text}", named "${label}"`);
    const wantAsk = ASK.test(name);
    if (wantAsk !== label.startsWith("Ask")) problems.push(`${file}: ${name}: "${label}"`);
    if (wantAsk) ask++;
    else book++;
  }
}
const old = path.join(out, "book-online", "index.html");
if (!existsSync(old)) problems.push("/book-online/ is gone: adverts and Google may still send visitors there");
else if (!/<meta name="robots" content="noindex/.test(readFileSync(old, "utf8"))) problems.push("/book-online/ is not noindex");
if (readFileSync(path.join(out, "sitemap.xml"), "utf8").includes("book-online")) problems.push("/book-online/ is in the sitemap");
if (!ask || !book) problems.push(`service buttons found: ${ask} ask, ${book} book`);
if (problems.length) {
  console.error("Booking buttons:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log(`booking buttons OK: ${book} Book, ${ask} Ask`);
