import { CONTACT } from "@/lib/contact";
import hoursFile from "@/data/hours.json";
import { hoursRows, type WeekHours } from "@/lib/hours-text";

/** Opening hours by day, from data/hours.json (written by the shop system, validated by scripts/validate-hours.mjs). */
export const HOURS: WeekHours = (hoursFile as { hours: WeekHours }).hours;

export const SITE = {
  name: "Pure Essentials London",
  // Live on the clinic's own domain from 2026-10-16 (Q22, owner's order); www kept as the
  // canonical host because the Wix site used it and the apex already redirected there.
  url: "https://www.pureessentialslondon.com",
  address: "155 King's Cross Road, London WC1X 9BN",
  email: CONTACT.email,
  // Clinic landline (PEL ruling 2026-09-13, queue row Q29): 0207 278 5812 written in
  // standard UK grouping for display, E.164 for the tel: link, international form for
  // JSON-LD. The old mobile number is not used anywhere.
  phoneDisplay: CONTACT.phoneDisplay,
  phoneHref: CONTACT.phoneHref,
  phoneSchema: CONTACT.phoneSchema,
  instagram: "https://www.instagram.com/pureessentialslondon/",
  whatsappNumber: CONTACT.whatsappNumber,
  // Rows from data/hours.json, then the bank holiday line. It states no time: each bank holiday's own hours
  // are an entry in data/closures.json, which the footer, /contact/ and the JSON-LD show.
  hours: [...hoursRows(HOURS), { days: "Bank Holidays", time: "Hours may vary" }],
  /**
   * Ad click reference (lib/clickref.ts, pattern: solution-sst-website). Only after Accept on the cookie banner, a visit
   * that arrived from a Google ad with gclid, gbraid or wbraid (or a later one within clickKeepDays) ends its WhatsApp
   * messages with [web-AD-<8 characters>], and a WhatsApp press posts that code and the reference to the clinic's own bot,
   * which keeps them in our system only. The tag id and conversion labels are in lib/ads.ts.
   * The privacy notice states these values; scripts/check-click-ref.mjs fails if the two differ, and a change to any of
   * them asks every visitor again (scripts/lib/consent-version.mjs).
   */
  googleAds: {
    /** The clinic's own bot route: write-only, always answers 204. Never another shop's address. */
    clickEndpoint: "https://pel-bot.gumon.io/m/click",
    /** Equal to the bot's SHOP_ID: sent as "site" and mixed into the code. */
    siteId: "pel",
    /** Days after the arrival from an ad that the browser keeps the click reference (lib/clickstore.ts). */
    clickKeepDays: 30,
    /** When the bot deletes the reference (poc/shop-agent/app/measurement.py: UNCLAIMED_DAYS, GCLID_DAYS). Change only with the bot. */
    clickRetention: "within 8 days if you do not message us, otherwise within 90 days after you tap a WhatsApp button",
    /** The hosting's request logs, which the bot does not control. */
    clickLogRetention: "separately, its server security logs, which include IP address and browser type, are kept for 12 months, with backup copies kept for up to 14 months",
  },
  company: {
    legalName: "PURE ESSENTIALS (LONDON) LTD",
    number: "09500632",
    jurisdiction: "England and Wales",
    registeredOffice: "129 Station Road, London NW4 4NJ",
  },
} as const;
