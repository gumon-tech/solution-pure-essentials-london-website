import type { Metadata } from "next";
import Welcome from "@/components/contact/Welcome";
import InfoPanel from "@/components/contact/InfoPanel";
import GettingHere from "@/components/contact/GettingHere";
import MapSection from "@/components/contact/MapSection";
import RoomsRow from "@/components/contact/RoomsRow";
import FaqExtra from "@/components/FaqExtra";
import JsonLd from "@/components/JsonLd";
import { clinicJsonLd } from "@/lib/structured-data";
import { SITE } from "@/lib/site";
import { hoursInline } from "@/lib/hours-text";

// Title and description from content/contact.md's front matter; the hours follow data/hours.json.
export const metadata: Metadata = {
  title: "Contact and Hours, King's Cross | Pure Essentials London",
  description: `Find us at 155 King's Cross Road, London WC1X 9BN. Open ${hoursInline(SITE.hours)}.`,
  alternates: {
    canonical: "/contact/",
  },
};

const H1 = "Find Us";

export default function ContactPage() {
  return (
    <main className="bg-cream">
      <JsonLd data={clinicJsonLd()} />
      <Welcome h1={H1} />
      <InfoPanel />
      <GettingHere />
      <MapSection />
      <RoomsRow />
      <FaqExtra />
    </main>
  );
}
