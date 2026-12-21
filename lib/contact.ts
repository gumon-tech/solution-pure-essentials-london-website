// The one place every customer contact / booking / chat target lives.
// Components read these through SITE (lib/site.ts) and waSite()/waLink(); never hard-code a
// number or booking URL anywhere else. Pattern follows solution-sst-website (lib/site.ts +
// lib/whatsapp.ts).
//
// Branch tpweb/bot-buttons (not live): whatsappNumber is the PEL shop-bot number (TBOT spec).
// main still carries the clinic number 447767496803. There is NO separate bot booking page:
// WhatsApp is the single primary path; Treatwell stays as the secondary route for now.

export const CONTACT = {
  /** wa.me wants digits only. Shop-bot WhatsApp number, +44 7353 827159. */
  whatsappNumber: "447353827159",
  /** Treatwell stays a second booking route (Q31). */
  treatwellUrl: "https://www.treatwell.co.uk/place/pure-essentials/",
  /** Clinic landline: display, tel: href, JSON-LD form. */
  phoneDisplay: "020 7278 5812",
  phoneHref: "tel:+442072785812",
  phoneSchema: "+44 20 7278 5812",
  email: "info@pureessentialslondon.com",
} as const;
