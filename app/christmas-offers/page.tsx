import type { Metadata } from "next";
import Offers from "@/components/Offers";

// Christmas and New Year offers as a page of their own, so the clinic can share one link
// (Instagram, WhatsApp). Same content as the home page section.
export const metadata: Metadata = {
  title: "Christmas and New Year Offers | Pure Essentials London",
  description:
    "Christmas price Ritual Head Spa £49 and the Korean Glass Glow Facial £80 at Pure Essentials London, King's Cross. Book on WhatsApp.",
  alternates: {
    canonical: "/christmas-offers/",
  },
  openGraph: {
    images: ["/video/offer-head-spa-poster.jpg"],
  },
};

export default function ChristmasOffersPage() {
  return (
    <main className="bg-cream">
      <Offers heading="h1" />
    </main>
  );
}
