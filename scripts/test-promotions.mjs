// Self-test for scripts/validate-promotions.mjs: one good file must pass, each bad one must fail for its reason.
// Run: node scripts/test-promotions.mjs
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(path.join(os.tmpdir(), "promos-"));
const good = {
  code: "P-AB12", title: "Second hour half price", eyebrow: "Autumn offer", detail: "Book a HIFU Face session and take £10 off.",
  points: ["HIFU Face", "King's Cross"], offer: "Mention this offer on WhatsApp or when you arrive", message: "Hi Pure Essentials, I'd like to book with the Autumn offer.",
  image: null, illustrative: false, starts: "2026-11-01", ends: "2026-11-30", ends_label: "Monday 30 November 2026", status: "live",
};
const file = (promotions, extra = {}) => ({ updated_at: "2026-10-31T09:00:00Z", promotions, ...extra });
const cases = [
  ["empty file", file([]), true],
  ["good offer", file([good]), true],
  ["ended offer kept as history", file([{ ...good, status: "ended" }]), true],
  ["expired but still live is not a build error (the page hides it)", file([{ ...good, starts: "2025-01-01", ends: "2025-01-31", ends_label: "Friday 31 January 2025" }]), true],
  ["unknown key", file([{ ...good, extra: 1 }]), false],
  ["missing key", file([{ ...good, points: undefined }]), false],
  ["duplicate code", file([good, good]), false],
  ["bad date", file([{ ...good, ends: "2026-11-31" }]), false],
  ["label does not match date", file([{ ...good, ends_label: "Tuesday 1 December 2026" }]), false],
  ["starts after ends", file([{ ...good, starts: "2026-12-01" }]), false],
  ["health claim: cure", file([{ ...good, detail: "Cures acne for good." }]), false],
  ["health claim: heals", file([{ ...good, offer: "Heals scars" }]), false],
  ["prescription medicine name", file([{ ...good, title: "Botox offer" }]), false],
  ["prescription medicine name: botulinum", file([{ ...good, detail: "Botulinum toxin this month" }]), false],
  ["guaranteed results", file([{ ...good, detail: "Guaranteed results in one session" }]), false],
  ["permanent results", file([{ ...good, detail: "Permanent hair removal" }]), false],
  ["the clinic's exact name passes", file([{ ...good, eyebrow: "At Pure Essentials London" }]), true],
  ["Thai script", file([{ ...good, detail: "นวดไทยลดพิเศษ" }]), false],
  ["emoji", file([{ ...good, title: "Offer \u{1F389}" }]), false],
  ["link", file([{ ...good, detail: "See https://example.com" }]), false],
  ["email", file([{ ...good, detail: "Write to a@b.co" }]), false],
  ["phone number", file([{ ...good, detail: "Ring 020 7946 0958 now" }]), false],
  ["old private number", file([{ ...good, detail: "Call 07716 888585" }]), false],
  ["tag typed into the text", file([{ ...good, message: "Hi [web-X]" }]), false],
  ["a menu price that is no longer in the menu only warns (a new offer with it is refused in test-workflow-rules.mjs)", file([{ ...good, detail: "HIFU Face only £29 this month" }]), true],
  ["missing image file", file([{ ...good, image: "/img/nope.jpg" }]), false],
  ["old /images/ path is not valid", file([{ ...good, image: "/images/real-reception-800.jpg" }]), false],
  ["review wording", file([{ ...good, detail: "Our five star reviews say it all" }]), false],
  ["rating wording", file([{ ...good, eyebrow: "Top rated" }]), false],
  ["the bot's own message wording", file([{ ...good, message: "Hi Pure Essentials, I'd like to book with your offer: Second hour half price." }]), true],
  ["message with a [web-X] tag is refused (the site adds it)", file([{ ...good, message: "Hi Pure Essentials, I'd like to book with your offer. [web-PR]" }]), false],
  ["message over 200 characters", file([{ ...good, message: "Hi Pure Essentials, " + "x".repeat(190) }]), false],
  ["unknown file key", file([good], { secret: "x" }), false],
];
let failed = 0;
cases.forEach(([name, body, ok], i) => {
  const f = path.join(dir, `${i}.json`);
  writeFileSync(f, JSON.stringify(body));
  const r = spawnSync("node", [path.join(here, "validate-promotions.mjs"), f], { encoding: "utf8" });
  const passed = r.status === 0;
  if (passed !== ok) {
    failed++;
    console.error(`FAIL ${name}: expected ${ok ? "pass" : "fail"}, got ${passed ? "pass" : "fail"}\n${r.stderr}`);
  } else console.log(`ok   ${name}`);
});
if (failed) process.exit(1);
console.log(`${cases.length} cases passed`);
