import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { DemoRibbon } from "@/components/demo-ribbon";
import { site, siteUrl } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
  weight: ["300", "400"],
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Morel — Atelier d’architecture à Annecy",
    template: "%s — Morel",
  },
  description: site.description,
  applicationName: site.legalName,
  authors: [{ name: site.legalName }],
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.legalName,
    title: "Morel — Atelier d’architecture à Annecy",
    description: site.description,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`js ${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-screen antialiased">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-ink focus:px-3 focus:py-2 focus:text-bg"
        >
          Aller au contenu
        </a>
        {children}
        <DemoRibbon />
      </body>
    </html>
  );
}
