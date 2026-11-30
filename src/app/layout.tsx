import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Both families are kept in the project (SIL Open Font Licence), so a build
// needs no network and the phone apps carry their own fonts.
const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-serif",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const jost = localFont({
  src: [{ path: "./fonts/jost-latin-wght-normal.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const title = "Mirror Fit · AI Trial Room";
const description =
  "Choose a garment design, photograph the fabric and the customer, and see the garment fitted on them.";

export const metadata: Metadata = {
  title,
  description,
  applicationName: "Mirror Fit",
  // A tool behind a sign-in has nothing for a search engine to list.
  robots: { index: false, follow: false },
  manifest: "/manifest.webmanifest",
  appleWebApp: { title: "Mirror Fit" },
  openGraph: { title, description, siteName: "Mirror Fit", type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FBF9F6",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
