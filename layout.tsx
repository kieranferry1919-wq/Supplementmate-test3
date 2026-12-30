import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://supplemate.ai").replace(/\/$/, "");

export const viewport: Viewport = {
  themeColor: "#1f3a2d",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Supplement Sage – SuppleMate | Evidence-Based AI Supplement & Safety Analyzer",
    template: "%s | Supplement Sage – SuppleMate",
  },
  description:
    "Cut through supplement hype with Supplement Sage (SuppleMate). Check clinical RCT efficacy grades (A–D), decode proprietary blends, screen drug–supplement interactions, and find out what is actually worth taking.",
  keywords: [
    "dietary supplement analyzer",
    "supplement efficacy database",
    "supplement interaction checker",
    "AI supplement advisor",
    "Supplement Sage",
    "SuppleMate",
    "evidence-based supplements",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Supplement Sage – SuppleMate",
    title: "Supplement Sage – SuppleMate | Know What's Worth Taking & Safe",
    description:
      "AI-powered clinical evidence grades, dosage & bioavailability guides, proprietary label decoder, and drug–supplement interaction screening.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Supplement Sage – SuppleMate | Evidence-Based AI Supplement App",
    description:
      "See which supplements are backed by human clinical trials, which are overpriced hype, and whether your stack is safe.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Supplement Sage – SuppleMate",
    url: siteUrl,
    applicationCategory: "HealthApplication",
    operatingSystem: "Web",
    description:
      "AI-powered dietary supplement evidence, efficacy, label transparency, and medication interaction analyzer.",
  };

  return (
    <html lang="en">
      <body className="min-h-screen bg-sand-50 text-sage-950 selection:bg-sage-200 selection:text-sage-950 font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
