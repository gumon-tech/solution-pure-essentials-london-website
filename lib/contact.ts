// The one place every customer contact / booking / chat target lives.
// Components read these through SITE (lib/site.ts) and waSite()/waLink(); never hard-code a
// number or booking URL anywhere else. Pattern follows solution-sst-website (lib/site.ts +
// lib/whatsapp.ts).
//
// whatsappNumber is the clinic's shop-bot number, live since 2026-12-22. There is NO separate bot booking page:
// WhatsApp is the only booking path the site shows (the clinic's order, 2026-12-22: no Treatwell links).

export const CONTACT = {
  /** wa.me wants digits only. Shop-bot WhatsApp number, +44 7353 827159. */
  whatsappNumber: "447353827159",
  /** Clinic landline: display, tel: href, JSON-LD form. */
  phoneDisplay: "020 7278 5812",
  phoneHref: "tel:+442072785812",
  phoneSchema: "+44 20 7278 5812",
  email: "info@pureessentialslondon.com",
} as const;
