// data/photos.json: photos the shop system added (files public/img/sp-<slug>-800.webp and -1600.webp) and which named place
// on the site each one fills. Unset (null) slot: the built-in photo from lib/images.ts. The slot list is scripts/lib/photo-slots.json.
import photos from "@/data/photos.json";
import slotList from "@/scripts/lib/photo-slots.json";

interface PhotoEntry {
  key: string;
  alt: string;
  w: number;
  h: number;
  w800: number;
  h800: number;
  added: string;
  status: "live" | "retired";
}
const FILE = photos as unknown as { images: PhotoEntry[]; slots: Record<string, string | null> };
const SLOT_IDS = new Set(slotList.slots.map((s) => s.id));

/** The bot-added photo for a named slot, or null for the built-in one. An unknown slot id is a build error. */
export function photoForSlot(slot: string): PhotoEntry | null {
  if (!SLOT_IDS.has(slot)) throw new Error(`unknown photo slot "${slot}" (scripts/lib/photo-slots.json)`);
  const key = FILE.slots[slot];
  if (!key) return null;
  return FILE.images.find((i) => i.key === key && i.status === "live") ?? null;
}
