import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { siteName, siteUrl } from "@/lib/site";
import "./globals.css";

const hanken = localFont({
  src: "../fonts/hanken-grotesk-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-hanken",
});

const description =
  "Sail a ferry through the night across the Visayas and dock her yourself in the morning. Free for Windows, with Android to follow.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteName, template: `%s | ${siteName}` },
  description,
  openGraph: { type: "website", siteName, title: siteName, description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#14233a" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Scripts add data-device and data-motion to this element before React starts.
    <html lang="en" className={hanken.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
