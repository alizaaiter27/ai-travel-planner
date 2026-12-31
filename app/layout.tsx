import type { Metadata } from "next";
import { Albert_Sans } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { THEME_SCRIPT } from "@/lib/theme-script";
import "./globals.css";

// next/font self-hosts the font: no request to Google from the browser.
const albert = Albert_Sans({
  variable: "--font-albert",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: {
    default: "RIHLA",
    template: "%s · RIHLA",
  },
  description:
    "Plan a day-by-day trip with real places, suggested times, and estimated costs.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the script below may add the "dark" class
    // before React starts, which is expected.
    <html lang="en" className={`${albert.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
