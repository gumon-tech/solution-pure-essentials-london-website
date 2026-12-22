import type { Metadata } from "next";
import Link from "next/link";
import MovedTo from "@/components/MovedTo";
import { MSG, TAG, buildWhatsAppLink } from "@/lib/whatsapp";

// Retired 2026-12-22 (the clinic's order): booking is on WhatsApp. The address stays, because adverts and Google may still point
// here: it is not in the menu or the sitemap, is noindex, and moves the visitor to /treatments/ inside the app, so a visit from an
// advert keeps its [web-AD] tag and its conversion measurement (a plain redirect page would drop the gclid).
export const metadata: Metadata = {
  title: "Book on WhatsApp | Pure Essentials London",
  description: "Booking at Pure Essentials London, King's Cross, is on WhatsApp.",
  alternates: { canonical: "/treatments/" },
  robots: { index: false, follow: true },
};

const LINK_CLASS =
  "text-espresso underline underline-offset-4 hover:text-oak focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak focus-visible:ring-offset-2 focus-visible:ring-offset-cream rounded-sm";

export default function BookOnlinePage() {
  return (
    <main className="bg-cream">
      <MovedTo href="/treatments/" />
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-16 lg:px-8">
        <h1 className="font-display text-5xl text-espresso lg:text-6xl">Book on WhatsApp</h1>
        <p className="mt-4 max-w-prose text-lg text-cocoa">
          Choose a treatment on our{" "}
          <Link href="/treatments/" className={LINK_CLASS}>
            price list
          </Link>
          , or{" "}
          <a href={buildWhatsAppLink(MSG.book, TAG.book)} target="_blank" rel="noopener" className={LINK_CLASS}>
            book on WhatsApp
          </a>
          .
        </p>
      </section>
    </main>
  );
}
