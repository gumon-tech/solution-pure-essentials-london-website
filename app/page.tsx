import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import Offers from "@/components/Offers";
import PromoCards from "@/components/PromoCards";
import { promotionsForBuild } from "@/lib/promotions-data";
import Groups from "@/components/home/Groups";
import HowItWorks from "@/components/home/HowItWorks";
import Clinic from "@/components/home/Clinic";
import CallToAction from "@/components/home/CallToAction";
import JsonLd from "@/components/JsonLd";
import { clinicJsonLd } from "@/lib/structured-data";

// Title, description and h1 from content/home.md's front matter.
export const metadata: Metadata = {
  title: "Beauty Treatments in King's Cross | Pure Essentials London",
  description:
    "Facials, HIFU, Laser, Body Contouring, Massage and Waxing at King's Cross, 7 days a week. Every treatment starts with a free consultation.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    images: ["/img/gen/real-reception-800.jpg"],
  },
};

const H1 = "Beauty and Skin Treatments in King's Cross";

export default function Home() {
  const { promos, buildDay } = promotionsForBuild();
  return (
    <main className="bg-cream">
      <JsonLd data={clinicJsonLd()} />
      <Hero h1={H1} />
      <Offers />
      {/* Current offers from data/promotions.json: only when one is live today. Anchor #promotions. */}
      <PromoCards promos={promos} buildDay={buildDay} />
      <Groups />
      <HowItWorks />
      <Clinic />
      <CallToAction />
    </main>
  );
}
