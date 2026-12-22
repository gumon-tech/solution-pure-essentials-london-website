import type { Metadata } from "next";
import localFont from "next/font/local";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StickyBar from "@/components/StickyBar";
import NoticeBand from "@/components/NoticeBand";
import { noticeForBuild } from "@/lib/notice-data";
import { getNavMenus } from "@/lib/nav";
import { SITE } from "@/lib/site";
import ConsentScript from "@/components/ConsentScript";
import ConsentBanner from "@/components/ConsentBanner";
import AdsTag from "@/components/AdsTag";
import { AdSource } from "@/components/AdSource";
import "./globals.css";

// The font files live in app/fonts (SIL Open Font License, texts beside them), so a build never waits for Google Fonts: a failed
// download there stopped site-check twice on 2026-12-22. They are Google's own variable files, latin subset only; a letter outside
// it (e.g. Polish or Cyrillic) falls back to a system font.
const display = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-latin.woff2", weight: "500 600", style: "normal" },
    { path: "./fonts/cormorant-garamond-italic-latin.woff2", weight: "500 600", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const body = localFont({
  src: "./fonts/jost-latin.woff2",
  weight: "300 500",
  style: "normal",
  variable: "--font-body",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  title: "Pure Essentials London",
  description:
    "Aesthetics and beauty treatments at 155 King's Cross Road, London WC1X 9BN.",
  metadataBase: new URL(SITE.url),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { notice, buildDay } = noticeForBuild();
  return (
    <html
      lang="en-GB"
      className={`${display.variable} ${body.variable}`}
      // Lets Next.js switch smooth scrolling off during route changes (app/globals.css
      // turns it on), so a new page starts at its top instantly.
      data-scroll-behavior="smooth"
    >
      <body>
        <ConsentScript />
        <Header menus={getNavMenus()} />
        <NoticeBand notice={notice} buildDay={buildDay} />
        <main>{children}</main>
        <Footer />
        <StickyBar />
        <ConsentBanner />
        <AdsTag />
        <AdSource />
      </body>
    </html>
  );
}
