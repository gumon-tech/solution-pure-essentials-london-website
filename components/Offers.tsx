import type { ReactNode } from "react";
import ArchOrnament from "@/components/ArchOrnament";
import LoopVideo from "@/components/LoopVideo";
import UntilLastDay from "@/components/UntilLastDay";
import { liveOffers, OFFER_BUTTONS, OFFER_PERIOD } from "@/lib/offers";
import { londonDay } from "@/lib/promotions";
import { MSG, TAG, buildWhatsAppLink } from "@/lib/whatsapp";

// Christmas and New Year offers (clinic WhatsApp 2026-11-04, KPEL's order of the same day).
// Wording ruled by KWS: the offer price alone, never a "was" or struck-through price, and
// the last day on the card (TWS, 2026-12-23: data/offers.json `ends`; the clinic can extend it). Each card, and the section with
// the last of them, leaves the page by itself after that day in London (UntilLastDay). Booking goes to the
// clinic's WhatsApp with an XMAS-* Ref so enquiries can be counted.
// The clips are the clinic's own, cut so no before-and-after frame or old-site end card
// remains (public/video/offer-*.mp4). Clients' consent is being asked of the clinic (KWS
// 2026-11-04: publish now; if the clinic asks, take a clip down the same day).
// `ended` is what to show when no offer is left (the page of its own needs something; the home page shows nothing).
export default function Offers({ heading = "h2", ended = null }: { heading?: "h1" | "h2"; ended?: ReactNode }) {
  const buildDay = londonDay();
  const offers = liveOffers(buildDay);
  if (offers.length === 0) return ended;
  const lastDay = offers.map((o) => o.ends).sort()[offers.length - 1];
  const Title = heading;
  const CardTitle = heading === "h1" ? "h2" : "h3";

  return (
    <UntilLastDay ends={lastDay} buildDay={buildDay} fallback={ended}>
    <section id="offers" className="bg-sand">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-16 lg:px-8">
        <ArchOrnament className="mb-4" />
        <Title
          className={
            heading === "h1"
              ? "rise-in font-display text-5xl text-espresso lg:text-6xl"
              : "reveal font-display text-4xl text-espresso"
          }
        >
          {`${OFFER_PERIOD} Offers`}
        </Title>
        <p className="reveal mt-4 max-w-prose text-lg text-cocoa">
          Treats for the festive season, at Pure Essentials London in King&apos;s Cross. Message us
          on WhatsApp to book and we will find you a time.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8">
          {offers.map((offer) => (
            <UntilLastDay key={offer.id} ends={offer.ends} buildDay={buildDay}>
            <article
              data-offer={offer.id}
              className="reveal grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-5 rounded-lg bg-cream p-4 shadow-soft sm:gap-6 sm:p-6"
            >
              <LoopVideo
                src={offer.video}
                poster={offer.poster}
                label={offer.videoLabel}
                className="aspect-[9/16] w-full rounded-arch bg-linen object-cover"
              />
              <div className="flex h-full flex-col">
                <p className="text-sm uppercase tracking-wide text-walnut">{offer.eyebrow}</p>
                <CardTitle className="mt-1 font-display text-2xl text-espresso">{offer.name}</CardTitle>
                {offer.duration ? <p className="mt-1 text-sm text-walnut">{offer.duration}</p> : null}
                <p className="mt-4 font-display text-3xl text-oak">
                  {offer.priceLabel ? (
                    <span className="block font-body text-sm uppercase tracking-wide text-walnut">
                      {offer.priceLabel}
                    </span>
                  ) : null}
                  £{offer.price}
                </p>
                {offer.description ? <p className="mt-4 text-cocoa">{offer.description}</p> : null}
                <p className="mt-4 text-sm font-medium text-espresso">Valid until {offer.endsLabel}</p>
                {OFFER_BUTTONS ? (
                  <div className="mt-auto pt-6">
                    <a
                      href={offer.whatsapp}
                      target="_blank"
                      rel="noopener"
                      className="pill inline-flex items-center justify-center whitespace-nowrap rounded-full bg-oak px-5 py-3 font-body text-white hover:opacity-90 sm:px-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oak focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                    >
                      Book on WhatsApp
                    </a>
                  </div>
                ) : null}
              </div>
            </article>
            </UntilLastDay>
          ))}
        </div>

        <p className="reveal mt-8 max-w-prose text-cocoa">
          Offers run over {OFFER_PERIOD} and are booked on WhatsApp. You can{" "}
          <a
            href={buildWhatsAppLink(MSG.book, TAG.offer)}
            target="_blank"
            rel="noopener"
            className="text-espresso underline underline-offset-4 hover:text-oak"
          >
            book our other treatments on WhatsApp
          </a>{" "}
          too.
        </p>
      </div>
    </section>
    </UntilLastDay>
  );
}
