// The consent text version ("cv"), worked out from the words themselves so it cannot be forgotten:
// "<siteId>-" + the first 8 hex characters of SHA-256 over
//   1. the cookie banner's words (lib/consent-text.json title and text),
//   2. the two sections of content/legal/privacy.md that explain what Accept allows (SECTIONS below),
//   3. the site id, the two retention values and the days the browser keeps the click, from lib/site.ts.
// Any change to them gives a new version: it is stored with the visitor's choice (lib/consent.ts), so everyone is asked
// again, and it is sent with every ad click reference. Used by next.config.mjs and scripts/check-click-ref.mjs.
// Pattern: solution-sst-website. Plain Node, no dependencies.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

export const SECTIONS = ["Advertising Cookies (Google Ads)", "Linking a Message to One of Our Adverts"];

const read = (root, file) => readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n");

/** The googleAds values of lib/site.ts, read as text because plain Node cannot import it. */
export function clickSettings(root) {
  const site = read(root, "lib/site.ts");
  const text = (key) => {
    const v = new RegExp(`${key}:\\s*"([^"]*)"`).exec(site)?.[1];
    if (!v) throw new Error(`lib/site.ts: googleAds.${key} not found`);
    return v;
  };
  const keepDays = Number(/clickKeepDays:\s*(\d+)\b/.exec(site)?.[1]);
  if (!(keepDays > 0)) throw new Error("lib/site.ts: googleAds.clickKeepDays is not a number of days above 0");
  return { endpoint: text("clickEndpoint"), siteId: text("siteId"), keepDays, retention: text("clickRetention"), logRetention: text("clickLogRetention") };
}

/** One "## " section of the privacy notice, lines joined, or an error if it is missing. */
export function noticeSection(root, title) {
  const part = read(root, "content/legal/privacy.md").split(/^## /m).find((s) => s.startsWith(`${title}\n`));
  if (!part) throw new Error(`content/legal/privacy.md has no section "${title}"`);
  return part.replace(/\s+/g, " ").trim();
}

export function consentVersion(root) {
  const { siteId, keepDays, retention, logRetention } = clickSettings(root);
  const banner = JSON.parse(read(root, "lib/consent-text.json"));
  const parts = [banner.title, banner.text, ...SECTIONS.map((s) => noticeSection(root, s)), siteId, retention, logRetention, String(keepDays)];
  return `${siteId}-${createHash("sha256").update(parts.join("\n\u0000\n"), "utf8").digest("hex").slice(0, 8)}`;
}
