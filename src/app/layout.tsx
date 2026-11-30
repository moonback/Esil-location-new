import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Playfair_Display } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { publicEnv } from "@/lib/env";
import "./globals.css";

const display = Playfair_Display({ variable: "--font-display", weight: ["600", "700"], subsets: ["latin"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

const description =
  "Location de matériel événementiel : mobilier, tables et chaises, sonorisation, éclairage, chapiteaux, vaisselle et décoration. Devis personnalisé.";

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: { default: "ESIL-LOCATION — Location de matériel événementiel", template: "%s | ESIL-LOCATION" },
  description,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "ESIL-LOCATION",
    title: "ESIL-LOCATION — Location de matériel événementiel",
    description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#141210" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
