// What the shop system may change in a data file that already exists on main (see HANDOFF, "Bot-edited data").
// Pure functions: before and after are the parsed JSON of HEAD^1 and HEAD. Used by scripts/check-shop-agent-diff.mjs.
const LISTS = {
  promotions: { list: "promotions", id: "code", mayChange: ["status", "ends", "ends_label"] },
  closures: { list: "closures", id: "code", mayChange: ["status", "to"] },
  "faq-extra": { list: "questions", id: "code", mayChange: ["status"] },
  photos: { list: "images", id: "key", mayChange: ["status"] },
};
// hours (one object) and notice (one slot, replaced as a whole) have no list; the validators hold their rules.
// services (price numbers only) and bookable (which rows say Book) have their own rules below; copy is a person's change here.
export const CONCERNS = ["promotions", "hours", "closures", "notice", "faq-extra", "photos", "services", "bookable"];

/** The data file of a concern (every concern is exactly one JSON file under data/). */
export const fileOf = (concern) => `data/${concern}.json`;

export function checkDiff(concern, before, after) {
  const errors = [];
  if (!CONCERNS.includes(concern)) return [`unknown concern "${concern}"`];
  if (concern === "services") return checkPrices(before, after);
  if (concern === "bookable") return checkBookable(before, after);
  const spec = LISTS[concern];
  if (!spec) return errors;
  const was = before?.[spec.list];
  const now = after?.[spec.list];
  if (!Array.isArray(was) || !Array.isArray(now)) return [`${spec.list} must be an array before and after`];
  const nowById = new Map(now.map((e) => [e?.[spec.id], e]));
  for (const [i, old] of was.entries()) {
    const id = old?.[spec.id];
    const cur = nowById.get(id);
    if (!cur) {
      errors.push(`${spec.list}: entry ${id} was removed (set its status instead; entries are never deleted)`);
      continue;
    }
    if (now[i]?.[spec.id] !== id) errors.push(`${spec.list}: entry ${id} moved (new entries go at the end)`);
    for (const k of new Set([...Object.keys(old), ...Object.keys(cur)])) {
      if (spec.mayChange.includes(k)) continue;
      if (JSON.stringify(old[k]) !== JSON.stringify(cur[k])) errors.push(`${spec.list}: ${id}.${k} was changed (only ${spec.mayChange.join(", ")} may change on an existing entry)`);
    }
  }
  const oldIds = new Set(was.map((e) => e?.[spec.id]));
  // Anything not in the old file must come after every old entry.
  let seenNew = false;
  for (const e of now) {
    if (!oldIds.has(e?.[spec.id])) seenNew = true;
    else if (seenNew) errors.push(`${spec.list}: new entries must be appended at the end (${e?.[spec.id]} comes after a new one)`);
  }
  return errors;
}

// services: the shop bot follows the clinic's Treatwell prices by itself, so nothing here waits for a person. It may change one thing:
// the number in price_gbp of a row that is live and already shows a price. Everything else is a person's change: adding, removing,
// renaming or reordering rows, any other field, a row that is held, under review or removed, and "ask for a quote" rows.
// A price that moves by more than PRICE_STEP may be a typo, so a person merges it.
export const PRICE_STEP = 0.5;

function checkPrices(before, after) {
  const errors = [];
  const was = before?.services;
  const now = after?.services;
  if (!Array.isArray(was) || !Array.isArray(now)) return ["services must be a list before and after"];
  const rest = (file) => JSON.stringify({ ...file, services: null });
  if (rest(before) !== rest(after)) errors.push("something outside the services list was changed");
  if (was.map((r) => r?.slug).join() !== now.map((r) => r?.slug).join()) return [...errors, "rows were added, removed, renamed or reordered (a person does that)"];
  for (const [i, old] of was.entries()) {
    const cur = now[i];
    if (JSON.stringify({ ...old, price_gbp: 0 }) !== JSON.stringify({ ...cur, price_gbp: 0 })) errors.push(`${old.slug}: something other than the price was changed`);
    if (old.price_gbp === cur.price_gbp) continue;
    if (old.status !== "live") errors.push(`${old.slug}: the row is ${old.status}, not live: its price is not touched`);
    else if (typeof old.price_gbp !== "number" || typeof cur.price_gbp !== "number") errors.push(`${old.slug}: a price is only changed, never added or taken away`);
    else if (!(cur.price_gbp > 0) || Math.abs(cur.price_gbp - old.price_gbp) > PRICE_STEP * old.price_gbp + 1e-9)
      errors.push(`${old.slug}: £${old.price_gbp} -> £${cur.price_gbp} moves more than ${PRICE_STEP * 100}% (check for a typo; a person merges a change that big)`);
  }
  return errors;
}

/** bookable: only the list of rows that say Book; ask_first (consultation first) is a person's list. */
function checkBookable(before, after) {
  if (!Array.isArray(after?.slugs)) return ["slugs must be a list"];
  const rest = (file) => JSON.stringify({ ...file, slugs: null });
  const errors = rest(before) === rest(after) ? [] : ["only slugs may change (ask_first is a person's list)"];
  for (const s of after.slugs) if ((before.ask_first ?? []).includes(s)) errors.push(`${s}: needs a consultation first, it always says Ask`);
  return errors;
}

/** What an offer says about money must be true when it is written: the texts of new offers, for the menu price rule of checkPublicText. */
export function newOfferTexts(before, after) {
  const known = new Set((before?.promotions ?? []).map((p) => p?.code));
  return (after?.promotions ?? []).filter((p) => !known.has(p?.code)).flatMap((p) => [p.title, p.eyebrow, p.detail, p.offer, p.message, ...(p.points ?? [])]).filter((t) => typeof t === "string");
}
