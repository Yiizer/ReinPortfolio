import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import RiseObserver from "@/components/RiseObserver";
import { themeScript } from "@/components/themeScript";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://reingavino.com"),
  title: {
    default: "Rein Gavino — Websites, POS and business systems",
    template: "%s | Rein Gavino",
  },
  description:
    "Rein Gavino helps businesses find, set up and build the right tools: websites, point-of-sale, business software and operational systems.",
  keywords: [
    "Rein Gavino",
    "Fullstack Developer",
    "Computer Engineer",
    "Philippines",
    "Next.js",
    "React",
    "TypeScript",
    "PostgreSQL",
    "Portfolio",
  ],
  authors: [{ name: "Rein Gavino", url: "https://reingavino.com" }],
  creator: "Rein Gavino",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://reingavino.com",
    title: "Rein Gavino — Websites, POS and business systems",
    description:
      "From website setup and POS solutions to business software and operational systems: the right tools, set up for your business.",
    siteName: "Rein Gavino Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rein Gavino — Websites, POS and business systems",
    description:
      "From website setup and POS solutions to business software and operational systems: the right tools, set up for your business.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#111214" },
    { media: "(prefers-color-scheme: light)", color: "#e9e8e5" },
  ],
  colorScheme: "dark light",
};

// Marks the page as animatable (unless reduced motion is on). RiseObserver
// reveals [data-rise] elements after hydration; if it has not started within
// 4 seconds (script error, failed hydration), everything is shown anyway.
const riseScript = `(function(){try{
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var d=document.documentElement;d.classList.add('can-animate');
setTimeout(function(){if(!window.__riseReady)d.classList.remove('can-animate')},4000);
}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${plexMono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: riseScript }} />
      </head>
      <body className="min-h-[100svh] bg-ground text-ink font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-copper focus:px-4 focus:py-2 focus:text-ground"
        >
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <RiseObserver />
      </body>
    </html>
  );
}
