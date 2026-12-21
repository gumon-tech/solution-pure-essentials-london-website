// The rules every piece of text the shop system writes must pass before it can reach the public site.
// One module, used by validate-promotions.mjs and every other validate-*.mjs. The same lists are exported to
// scripts/lib/public-text.json (node scripts/lib/export-public-text.mjs) so the shop bot can run them before it opens a pull request.
// Plain Node, no dependencies.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export const EMOJI = /\p{Extended_Pictographic}/u;
// The public text of this clinic is English; the shop system refuses Thai script too.
export const THAI = /[฀-๿]/;
export const LINK = /https?:\/\/|www\./i;
export const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
export const PHONE_LIKE = /(?<![\w])\+?\d[\d\s().-]{7,}\d/;
export const PHONE_MIN_DIGITS = 9;
// The old mobile number (old Wix site, "Mob: 0771 688 8585") is not used anywhere (lib/site.ts). Fragments of it are refused.
export const OLD_NUMBER_FRAGMENTS = ["07716", "0771 688", "7716 888", "771688"];
export const WEB_TAG = /\[web-/i;
// Medical and prescription-medicine claims an aesthetics clinic may not make in advertising (UK ASA / CAP code, MHRA: no
// advertising of prescription-only medicines such as botulinum toxin; no cure, diagnosis or disease claims; no guaranteed or
// permanent results). Narrower than the massage list the SST site uses. PEL owner/KPEL to confirm this list.
export const HEALTH = /\b(botox|botulinum\w*|dysport|azzalure|bocouture|xeomin|vistabel|prescription\w*|prescrib\w*|cure\w*|heal\w*|detox\w*|toxins?|diagnos\w*|disease\w*|illness\w*|cancer|covid|clinically proven|guarantee\w*|permanent\w*|miracle\w*|medical grade)\b/i;
// No review claims: the site quotes no reviews, ratings or stars (DMCC Act 2024, HANDOFF rules).
export const REVIEW_WORDS = /(\breviews?\b|\breviewed\b|\brated\b|\bratings?\b|\bstars?\b|★|⭐|\b5[- ]?stars?\b|\btestimonials?\b|\btrustpilot\b|\bgoogle reviews?\b)/i;

/** Facts from the repo the rules depend on: service prices and the clinic's exact display name. */
export function loadFacts(root = ROOT) {
  const services = JSON.parse(readFileSync(path.join(root, "data/services.json"), "utf8")).services;
  const site = readFileSync(path.join(root, "lib/site.ts"), "utf8");
  return {
    // price_gbp is null for a few rows (no price shown); only numbers count.
    servicePrices: new Set(services.map((s) => s.price_gbp).filter((p) => typeof p === "number")),
    // PEL takes no deposit: no amount is allowed as "the deposit" (NaN never matches).
    deposit: NaN,
    // The clinic's exact display name may use a word the list blocks; same exemption as the shop system.
    shopName: /\bname:\s*"([^"]+)"/.exec(site)?.[1] ?? "",
  };
}

export const scrubName = (t, shopName) =>
  shopName ? t.split(new RegExp(shopName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")).join(" ") : t;

export const isDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);
export const isTimestamp = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(s);

/** "Monday 30 November 2026" for a YYYY-MM-DD date. */
export const dateLabel = (s) => {
  const d = new Date(`${s}T00:00:00Z`);
  const f = (o) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(d);
  return `${f({ weekday: "long" })} ${d.getUTCDate()} ${f({ month: "long" })} ${d.getUTCFullYear()}`;
};

/**
 * Problems in one piece of public text, as short messages (the caller adds where). Empty array = fine.
 * facts: from loadFacts(). options:
 *   money: "discount" (default: a "£5 off" style amount is fine) or "none" (no £ at all)
 *   allowTherapist: alt text may say "therapist" (it describes the photo; the list blocks it as a health word)
 */
export function checkPublicText(t, facts, { money = "discount", allowTherapist = false } = {}) {
  const out = [];
  const head = `"${t.slice(0, 40)}"`;
  if (EMOJI.test(t)) out.push(`emoji in ${head}`);
  if (LINK.test(t)) out.push(`link in ${head} (the only link on a card is the clinic's own WhatsApp button)`);
  if (EMAIL.test(t)) out.push(`email address in ${head}`);
  if (PHONE_LIKE.test(t) && t.replace(/\D/g, "").length >= PHONE_MIN_DIGITS) out.push(`phone-like number in ${head}`);
  if (OLD_NUMBER_FRAGMENTS.some((f) => t.includes(f))) out.push("the old private phone number");
  if (WEB_TAG.test(t)) out.push("the [web-X] tag is added by the site, not written in the text");
  if (THAI.test(t)) out.push(`Thai script in ${head} (the public text is English)`);
  let healthText = scrubName(t, facts.shopName);
  if (allowTherapist) healthText = healthText.replace(/\btherapists?\b/gi, " ");
  if (HEALTH.test(healthText)) out.push(`health-result wording in ${head} (the site makes no health claims)`);
  if (REVIEW_WORDS.test(t)) out.push(`review or rating wording in ${head} (the site makes no review claims)`);
  // Service prices come only from data/services.json. A discount amount ("£5 off") is fine.
  for (const m of t.matchAll(/£(\d+(?:\.\d+)?)/g)) {
    if (money === "none") {
      out.push(`£${m[1]}: no money amounts in this field`);
      continue;
    }
    const v = Number(m[1]);
    const after = t.slice(m.index + m[0].length, m.index + m[0].length + 24).toLowerCase();
    const before = t.slice(Math.max(0, m.index - 12), m.index).toLowerCase();
    const isDiscount = /^\s*(off|discount|gift voucher|voucher|credit|saving)/.test(after) || /(save|off|take|extra)\s*$/.test(before);
    if (!isDiscount && !facts.servicePrices.has(v)) out.push(`£${m[1]} is neither a discount nor a price in services.json`);
  }
  return out;
}

/** Shared helpers for the small validators: collect errors, load JSON, print and exit. */
export function makeReporter(name) {
  const errors = [];
  return {
    fail: (m) => errors.push(m),
    errors,
    finish(okMessage) {
      if (errors.length) {
        console.error(`${name} has problems:\n- ` + errors.join("\n- "));
        process.exit(1);
      }
      console.log(okMessage);
    },
  };
}

export function loadJsonOrExit(file, label) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    console.error(`${label} is not valid JSON: ${e.message}`);
    process.exit(1);
  }
}

export const isObject = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
