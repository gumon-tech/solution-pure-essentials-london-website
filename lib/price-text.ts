// Prices in sentences and tables of content/stories/*.md come from data/services.json, never typed, so a price changed there
// (the shop bot follows the clinic's Treatwell menu) changes everywhere. No imports: scripts/validate-prices.mjs runs this file too.
//   {{price:<slug>}}        the price of one live row: £80
//   {{from:<a>,<b>,...}}    the lowest price of the live rows with these slugs or category ids: £45
//   | ... | {{price}} | <slug> |   a price table row: the price of the row's own slug, "from" and "Ask for a quote" included

export interface PricedRow {
  slug: string;
  category: string;
  price_gbp: number | null;
  price_from: boolean;
}

/** 45 -> "£45", 1300 -> "£1,300", 59.5 -> "£59.50". */
export function pounds(n: number): string {
  const [whole, pence] = n.toFixed(2).split(".");
  return `£${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${pence === "00" ? "" : `.${pence}`}`;
}

/** Fills every price token; rows are the live rows. Throws when a token names nothing with a price. */
export function fillPrices(md: string, rows: readonly PricedRow[]): string {
  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  const priceOf = (slug: string): number => {
    const p = bySlug.get(slug)?.price_gbp;
    if (typeof p !== "number") throw new Error(`{{price:${slug}}}: no live row with a price in data/services.json`);
    return p;
  };
  return md
    .replace(/^(\|.*\| )\{\{price\}\}( \| ([A-Za-z0-9_]+) \|)$/gm, (_, before: string, after: string, slug: string) => {
      const r = bySlug.get(slug);
      if (!r) throw new Error(`price table row "${slug}" is not a live row in data/services.json`);
      return `${before}${r.price_gbp === null ? "Ask for a quote" : `${r.price_from ? "From " : ""}${pounds(r.price_gbp)}`}${after}`;
    })
    .replace(/\{\{price:([A-Za-z0-9_-]+)\}\}/g, (_, slug: string) => pounds(priceOf(slug)))
    .replace(/\{\{from:([A-Za-z0-9_,-]+)\}\}/g, (_, list: string) => {
      const wanted = list.split(",");
      for (const w of wanted) if (!rows.some((r) => r.slug === w || r.category === w)) throw new Error(`{{from:${list}}}: "${w}" is not a live slug or a category in data/services.json`);
      const prices = rows.filter((r) => wanted.includes(r.slug) || wanted.includes(r.category)).flatMap((r) => (r.price_gbp === null ? [] : [r.price_gbp]));
      if (!prices.length) throw new Error(`{{from:${list}}}: none of these rows has a price`);
      return pounds(Math.min(...prices));
    });
}
