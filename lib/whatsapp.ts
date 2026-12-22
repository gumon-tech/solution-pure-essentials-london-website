import { CONTACT } from "@/lib/contact";

/**
 * Every WhatsApp link on the site is built here and nowhere else (pattern: solution-sst-website
 * lib/whatsapp.ts). The shop bot reads the source tag at the end of each message.
 *
 * Tag rules (TBOT spec): one space, then [web-X], X = 1 or 2 capital letters, last thing in the
 * message; straight apostrophe in "I'd" (never a curly one); English text. QS is reserved for a
 * printed QR in the clinic and is not used on the site.
 *
 * TAG REGISTRY (surface -> tag). Add a surface here before using it; never invent a tag in a component.
 *   N   Header "WhatsApp" button (every page, desktop and mobile menu)
 *   O   Home hero button
 *   T   Home closing call-to-action ("Ready When You Are")
 *   SB  Sticky mobile bar (every page)
 *   F   Footer WhatsApp link (every page)
 *   C   /contact/ WhatsApp button
 *   B   /book-online/ (retired page, noindex, moves visitors to /treatments/) "Book on WhatsApp" link
 *   M   /treatments/ price-list row buttons (one per service)
 *   FP  Family landing pages (/massage-kings-cross/ etc.): row buttons and "Ask for a Quote"
 *   ST  Storytelling landing pages: price-row buttons and the primary call-to-action
 *   PR  Seasonal offer cards (/christmas-offers/ and the home offers section)
 *   AD  Replaces the surface tag on every button for a visit that arrived from a Google Ads click
 *       (components/AdSource.tsx)
 */
export const TAG = {
  header: "N",
  hero: "O",
  closing: "T",
  sticky: "SB",
  footer: "F",
  contact: "C",
  book: "B",
  menu: "M",
  family: "FP",
  story: "ST",
  offer: "PR",
  ad: "AD",
} as const;

/** The source tag at the end of a message: " [web-X]". X in group 1. */
export const TAG_AT_END = / \[web-([A-Z]{1,2})\]$/;

const PEL = "Hi Pure Essentials,";

/**
 * "a HIFU Face", "an Acne Facial", "an IPL ...", "a One ...". Vowel letters take "an", with the
 * sound exceptions below; short all-capital acronyms are judged by how their first letter is said.
 */
export function withArticle(name: string): string {
  const w = name.trim().split(/\s+/)[0] ?? "";
  let an: boolean;
  if (/^(8|11|18)/.test(w)) an = true;
  else if (/^\d/.test(w)) an = false;
  else if (/^(one|once|use|usu|uni|eu|ur[ai])/i.test(w) || /^hifu$/i.test(w)) an = false;
  else if (/^[A-Z]{2,3}$/.test(w)) an = /^[AEFHILMNORSX]/.test(w);
  else an = /^[aeiou]/i.test(w);
  return `${an ? "an" : "a"} ${name.trim()}`;
}

export const MSG = {
  book: `${PEL} I'd like to book a treatment please.`,
  question: `${PEL} I have a question please.`,
  service: (name: string) => `${PEL} I'd like to book ${withArticle(name)} please.`,
  /** For treatments the shop bot cannot book by itself (askFirst in lib/services.ts). */
  ask: (name: string) => `${PEL} I'd like to ask about ${name} please.`,
  quote: (name: string) => `${PEL} I'd like a quote for ${name} please.`,
  offer: (period: string, name: string, priceText: string) =>
    `${PEL} I'd like to book the ${period} offer: ${name}, ${priceText} please.`,
};

/** https://wa.me/<digits>?text=<encoded message + " [web-X]">. target="_blank" rel="noopener" on the anchor. */
export function buildWhatsAppLink(message: string, tag: string): string {
  const text = `${message.trim()} [web-${tag}]`;
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
