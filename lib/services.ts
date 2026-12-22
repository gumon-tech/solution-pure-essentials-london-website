// Types and accessors over data/services.json.
//
// This file matches the JSON shape exactly (see data/services.schema.json for the
// machine-checked version of the same rules). One thing the schema documents that a
// plain TypeScript type cannot: every "held" status row carries category "held" as a
// sentinel value instead of one of the 11 real category ids (verified against the
// live file 2026-09-13: all 59 held rows, zero exceptions). CategoryId below includes
// it for that reason.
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

/**
 * The rows the shop bot can book in chat. It books only what is on the clinic's own Treatwell menu, matched by name with that menu
 * on 2026-12-22, and never injections, fillers, IV drips, PRP or mesotherapy: those go to the team for a consultation first.
 * These rows say "Book on WhatsApp"; every other row, a new one included, says "Ask on WhatsApp".
 * To move a row, see that its name is on the menu, then add its slug here.
 */
const BOT_BOOKS = new Set([
  // body
  "3d_lipo", "cryoelectrolipolysis_one_area", "cryoelectrolipolysis_two_areas", "cryoelectrolipolysis_three_areas", "emsculpt",
  "hifu_small_area_knees_armpit_bust_lift", "hifu_med_area_flappy_arms_lovehandle", "large_area_outer_thighs_full_stomach",
  "aesthetics_1_emsculpt", "aesthetics_body_3d_lipo", "aesthetics_body_emsculpt", "aesthetics_body_hifu_body",
  // carboxytherapy
  "collagen", "carboxytherapy_face_eyes_45", "carboxytherapy_body", "aesthetics_body_carboxytherapy",
  // HIFU face
  "aesthetics_1_hifu", "full_face_chin_neck", "full_face_neck", "hifu_cheek_jawline_neck", "hifu_eyes", "hifu_smile_line", "neck",
  // facials
  "hydrofacial", "aesthetics_1_hydro_facial", "brightening_and_glowing_facial", "facials_1_diamondtome_microdermabrasion",
  "diamondtome_microdermabrasion_1_hr",
  // skin and laser
  "microneedling_face", "aesthetics_1_microneedling", "radio_frequency_indiba", "radio_frequency_indiba_full_back_leg",
  "aesthetics_body_indiba_deep_beauty", "thermal_peel_rejuvenations", "aesthetics_1_ipl_intense_pulsed_light",
  // massage and head spa
  "face_massage", "foot_leg_massage", "swedish_massage", "swedish_massage_1_hr", "tension_neck_sculp_massage_intense",
  "therapeutic_lymphatic_drainage_massage", "therapeutic_lymphatic_drainage_massage_1", "head_spa_ritual", "head_spa_exotic",
  // men's waxing (Half Back is not on the menu)
  "men_s_waxing_eyebrow", "men_s_waxing_full_arm", "men_s_waxing_full_leg", "men_s_waxing_half_arm", "men_s_waxing_half_chest",
  "men_s_waxing_full_back", "men_s_waxing_half_leg", "men_s_waxing_shoulder", "men_s_waxing_stomach",
]);

/** True when the row's button says "Ask on WhatsApp": the shop bot cannot book it by itself. */
export function askFirst(s: Pick<Service, "slug" | "category">): boolean {
  return s.category !== "waxing-ladies" && !BOT_BOOKS.has(s.slug);
}

export interface WaButton {
  waHref: string;
  waLabel: "Book on WhatsApp" | "Ask on WhatsApp";
  waAriaLabel: string;
}

/** The WhatsApp button of one service row: link, visible words and accessible name; tag says which surface it is on. */
export function waButton(s: Pick<Service, "slug" | "category">, name: string, tag: string): WaButton {
  const ask = askFirst(s);
  const waLabel = ask ? "Ask on WhatsApp" : "Book on WhatsApp";
  return { waHref: buildWhatsAppLink(ask ? MSG.ask(name) : MSG.service(name), tag), waLabel, waAriaLabel: `${waLabel}: ${name}` };
}
