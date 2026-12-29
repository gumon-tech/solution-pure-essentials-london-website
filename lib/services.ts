// Types and accessors over data/services.json.
//
// This file matches the JSON shape exactly (see data/services.schema.json for the
// machine-checked version of the same rules). One thing the schema documents that a
// plain TypeScript type cannot: every "held" status row carries category "held" as a
// sentinel value instead of one of the 11 real category ids (verified against the
// live file 2026-09-13: all 59 held rows, zero exceptions). CategoryId below includes
// it for that reason.
import bookable from "@/data/bookable.json";
import data from "@/data/services.json";
import { MSG, buildWhatsAppLink } from "@/lib/whatsapp";

/** "removed" (queue row Q42): taken off the site at the clinic's request; never rendered. */
export type ServiceStatus = "live" | "held" | "review" | "removed";

/** The 11 real category ids, plus the "held" sentinel used only on held-status rows. */
export type CategoryId =
  | "hifu"
  | "laser"
  | "skin"
  | "skinboosters"
  | "carboxy"
  | "body"
  | "hair"
  | "facials"
  | "massage"
  | "head-spa"
  | "waxing-ladies"
  | "waxing-men"
  | "held";

export interface Category {
  id: string;
  title: string;
}

export interface Service {
  slug: string;
  name: string;
  category: CategoryId;
  status: ServiceStatus;
  price_gbp: number | null;
  price_from: boolean;
  /** Public name set by PEL; render this instead of `name` when present. */
  display_name?: string | null;
  duration: string | null;
  source: string;
  note: string;
}

export interface ServicesFile {
  _about: string;
  currency: string;
  categories: Category[];
  services: Service[];
}

const file = data as unknown as ServicesFile;

/** Live rows only. Held and review rows never appear here. */
export function liveServices(): Service[] {
  return file.services.filter((s) => s.status === "live");
}

/** Live rows grouped by their real category id (the "held" sentinel never appears). */
export function servicesByCategory(): Record<string, Service[]> {
  const out: Record<string, Service[]> = {};
  for (const cat of file.categories) out[cat.id] = [];
  for (const s of liveServices()) {
    if (!out[s.category]) out[s.category] = [];
    out[s.category].push(s);
  }
  return out;
}

/** Rows that say "Book on WhatsApp": written by the shop bot from the clinic's Treatwell menu and shifts, never typed here (data/bookable.json). */
const BOOKABLE = new Set(bookable.slugs);
/** Consultation first, whatever the menu says: injections, fillers, IV drips, PRP and the rest of ask_first in the same file. */
const ASK_FIRST = new Set(bookable.ask_first);

/** True when the row's button says "Ask on WhatsApp": the shop bot cannot book it by itself now. */
export function askFirst(s: Pick<Service, "slug">): boolean {
  return ASK_FIRST.has(s.slug) || !BOOKABLE.has(s.slug);
}

export interface WaButton {
  waHref: string;
  waLabel: "Book on WhatsApp" | "Ask on WhatsApp";
  waAriaLabel: string;
}

/** The WhatsApp button of one service row: link, visible words and accessible name; tag says which surface it is on. */
export function waButton(s: Pick<Service, "slug">, name: string, tag: string): WaButton {
  const ask = askFirst(s);
  const waLabel = ask ? "Ask on WhatsApp" : "Book on WhatsApp";
  return { waHref: buildWhatsAppLink(ask ? MSG.ask(name) : MSG.service(name), tag), waLabel, waAriaLabel: `${waLabel}: ${name}` };
}
