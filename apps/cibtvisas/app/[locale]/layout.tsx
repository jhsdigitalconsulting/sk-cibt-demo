import type { Metadata, Viewport } from "next";
import { Source_Sans_3, Source_Code_Pro } from "next/font/google";
import "../../styles/globals.css";
import { SiteContextProvider, brandColors } from "@repo/components";
import { DEFAULT_LOCALE, matchLocale } from "@repo/components/utils";
import { getSiteContext } from "../../lib/builder";

// Typography: Cambria (headings) is a system font stack defined in
// globals.css (--font-secondary); it is not available as a web font.
// Source Sans 3 is the current Google Fonts name for Source Sans Pro.
const fontSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-source-sans",
  display: "swap",
});

const fontMono = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-source-code",
  display: "swap",
});

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16", type: "image/png" },
      { url: "/cibt-icon.png", sizes: "144x144", type: "image/png" },
    ],
    apple: "/cibt-icon.png",
  },
  other: {
    "format-detection": "telephone=no",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: brandColors["blue-dark"], // surface/inverse
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // The proxy guarantees a valid locale here. If a request slips past it
  // (e.g. "/foo.html"), fall back to the default so the page still renders
  // and the route's own validation can 404 it.
  const { locale: rawLocale } = await params;
  const locale = matchLocale(rawLocale) ?? DEFAULT_LOCALE;
  const siteContext = await getSiteContext(locale);

  return (
    <html lang={locale} className={`${fontSans.variable} ${fontMono.variable}`}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css"
          integrity="sha512-Kc323vGBEqzTmouAECnVceyQqyqdsSiqLQISBL29aUW4U/M7pSPA/gEUZQqv1cwx4OnYxTxve5UMg5GT6L4JJg=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body className="antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:px-4 focus:py-2 focus:bg-action-primary-bg focus:text-action-primary-text"
        >
          Skip to main content
        </a>
        <SiteContextProvider siteContext={siteContext}>
          {children}
        </SiteContextProvider>
      </body>
    </html>
  );
}
