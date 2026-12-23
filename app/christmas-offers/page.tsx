import type { Metadata } from "next";
import Link from "next/link";
import Offers from "@/components/Offers";
import { liveOffers, OFFER_PERIOD } from "@/lib/offers";

// Christmas and New Year offers as a page of their own, so the clinic can share one link
// (Instagram, WhatsApp). Same content as the home page section. After the last day the address
// still answers, says the offers have ended, and is noindex and out of the sitemap.
export function generateMetadata(): Metadata {
  const offers = liveOffers();
  const base: Metadata = { title: `${OFFER_PERIOD} Offers | Pure Essentials London`, alternates: { canonical: "/christmas-offers/" } };
  if (offers.length === 0) {
    return {
      ...base,
      description: "Our seasonal offers have ended. See treatments and prices at Pure Essentials London, King's Cross.",
      robots: { index: false, follow: true },
    };
  }
  const names = offers.map((o) => `${o.priceLabel ? `${o.priceLabel} ` : ""}${o.name} £${o.price}`).join(" and ");
  return {
    ...base,
    description: `${names} at Pure Essentials London, King's Cross. Book on WhatsApp.`,
    openGraph: { images: ["/video/offer-head-spa-poster.jpg"] },
  };
}

const ENDED = (
  <section id="offers-ended" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-16 lg:px-8">
    <h1 className="font-display text-5xl text-espresso lg:text-6xl">These Offers Have Ended</h1>
    <p className="mt-4 max-w-prose text-lg text-cocoa">
      See all our{" "}
      <Link href="/treatments/" className="text-espresso underline underline-offset-4 hover:text-oak">
        treatments and prices
      </Link>
      .
    </p>
  </section>
);

export default function ChristmasOffersPage() {
  return (
    <main className="bg-cream">
      <Offers heading="h1" ended={ENDED} />
    </main>
  );
}
