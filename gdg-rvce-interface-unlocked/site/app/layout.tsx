import type { Metadata } from "next";
import "./globals.css";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import ClickHalo from "@/components/ClickHalo";
import Intro from "@/components/Intro";
import GoogleBackdrop from "@/components/GoogleBackdrop";
import BgPulse from "@/components/BgPulse";
import RouteBar from "@/components/RouteBar";
import CursorTrail from "@/components/CursorTrail";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const metadata: Metadata = {
  title: "GDG on Campus RVCE",
  description: "Events, recaps and the team behind GDG on Campus RVCE.",
};

const themeScript = `try{var t=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
        <noscript><style>{".intro{display:none!important}"}</style></noscript>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-bg focus:p-3 focus:font-bold">Skip to content</a>
        <GoogleBackdrop />
        <BgPulse />
        <RouteBar />
        <SiteNav />
        <main id="main" className="mx-auto max-w-[88rem] px-4 py-8 sm:px-6 sm:py-12 lg:px-10">{children}</main>
        <SiteFooter />
        <ClickHalo />
        <Intro />
        <CursorTrail />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
