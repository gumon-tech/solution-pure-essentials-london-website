"use client";

import { useEffect, useState } from "react";
import ArchOrnament from "@/components/ArchOrnament";
import { isShownOn, londonDay, type Promotion } from "@/lib/promotions";
import { TAG, buildWhatsAppLink } from "@/lib/whatsapp";

/**
 * Current offers from data/promotions.json, anchor #promotions, on the home page. `promos` are the ones live on the build
 * day; once the page loads the browser drops any whose last day has passed since the build. With nothing to show the
 * section is not rendered at all. (Pattern: solution-sst-website components/PromoCards.tsx. The seasonal cards in
 * components/Offers.tsx come from data/offers.json and are a separate, person-edited thing.)
 */
export default function PromoCards({ promos, buildDay }: { promos: Promotion[]; buildDay: string }) {
  const [day, setDay] = useState(buildDay);
  useEffect(() => {
    setDay(londonDay());
  }, []);
  const shown = promos.filter((p) => isShownOn(p, day));
  if (shown.length === 0) return null;
  return (
    <section id="promotions" className="scroll-mt-24 bg-sand" aria-labelledby="promos-h">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-16 lg:px-8">
        <ArchOrnament className="mb-4" />
        <h2 id="promos-h" className="font-display text-4xl text-espresso">
          Current Offers
        </h2>
        <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {shown.map((p) => (
            <li key={p.code} data-promo={p.code}>
              <article className="flex h-full flex-col rounded-lg bg-cream p-6 shadow-soft">
                {p.eyebrow && <p className="font-body text-xs uppercase tracking-[0.12em] text-walnut">{p.eyebrow}</p>}
                <h3 className="mt-2 font-display text-2xl text-espresso">{p.title}</h3>
                <p className="mt-3 text-cocoa">{p.detail}</p>
                {p.points.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {p.points.map((pt) => (
                      <li key={pt} className="rounded-full bg-sand px-3 py-1 text-sm text-espresso">
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
                {p.offer && <p className="mt-3 text-sm text-cocoa">{p.offer}</p>}
                <p className="mt-3 text-sm font-medium text-espresso">Valid until {p.ends_label}</p>
                <div className="mt-auto pt-5">
                  <a
                    href={buildWhatsAppLink(p.message, TAG.offer)}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Book on WhatsApp: ${p.title}`}
                    className="pill inline-flex items-center justify-center whitespace-nowrap rounded-full bg-oak px-5 py-3 font-body text-white hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                  >
                    Book on WhatsApp
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
