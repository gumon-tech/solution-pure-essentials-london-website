// Seasonal offers (Christmas and New Year 2026, clinic WhatsApp 2026-11-04), read from
// data/offers.json. An offer tied to a menu row takes its name, duration and description
// from that row, so the offer never disagrees with the menu on anything but the price.
import data from "@/data/offers.json";
import { liveServices } from "@/lib/services";
import { getRowDescriptions } from "@/lib/row-descriptions";
import { MSG, TAG, buildWhatsAppLink } from "@/lib/whatsapp";

export interface Offer {
  id: string;
  ref: string;
  /** Category id on /treatments/ that points to the offer. */
  category: string;
  eyebrow: string;
  name: string;
  priceLabel: string | null;
  price: number;
  duration: string | null;
  description: string;
  video: string;
  poster: string;
  videoLabel: string;
  whatsapp: string;
}

export const OFFER_PERIOD: string = data.period;

/** False while the shop bot does not know the offers yet: the cards show, without their own WhatsApp button. */
export const OFFER_BUTTONS: boolean = data.booking_button;

export function liveOffers(): Offer[] {
  const rows = liveServices();
  const descriptions = getRowDescriptions().rows;
  return data.offers
    .filter((o) => o.status === "live")
    .map((o) => {
      const row = o.service_slug ? rows.find((s) => s.slug === o.service_slug) : undefined;
      if (o.service_slug && !row) {
        throw new Error(`data/offers.json: ${o.id} names service ${o.service_slug}, which is not live`);
      }
      const name = row ? row.display_name ?? row.name : o.name;
      const description = (row ? descriptions.get(row.slug) : "description" in o ? o.description : null) ?? "";
      const priceText = o.price_label ? `${o.price_label} £${o.price_gbp}` : `£${o.price_gbp}`;
      return {
        id: o.id,
        ref: o.ref,
        category: o.category,
        eyebrow: o.eyebrow,
        name,
        priceLabel: o.price_label,
        price: o.price_gbp,
        duration: (row ? row.duration : "duration" in o ? o.duration : null) ?? null,
        description,
        video: o.video,
        poster: o.poster,
        videoLabel: o.video_label,
        whatsapp: buildWhatsAppLink(MSG.offer(OFFER_PERIOD, name, priceText), TAG.offer),
      };
    });
}
