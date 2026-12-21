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
  treatwell: CONTACT.treatwellUrl,
  whatsappNumber: CONTACT.whatsappNumber,
  // Rows from data/hours.json, then the bank holiday line (not in hours.json: a bank holiday that differs is a closure,
  // data/closures.json). Same shape and wording as before the data file existed.
  hours: [...hoursRows(HOURS), { days: "Bank Holidays", time: "11:00 to 20:00" }],
  company: {
    legalName: "PURE ESSENTIALS (LONDON) LTD",
    number: "09500632",
    jurisdiction: "England and Wales",
    registeredOffice: "129 Station Road, London NW4 4NJ",
  },
} as const;
