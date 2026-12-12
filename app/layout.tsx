import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n/context";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next"
import { GoogleTagScripts } from "@/components/analytics/GoogleTagScripts";
import "./globals.css";
import ServiceWorkerIntegrity from "@/components/offline/ServiceWorkerIntegrity";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  OG_IMAGE_URL,
  OG_IMAGE_WIDTH,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_ALT,
  TWITTER_CREATOR,
} from '@/lib/seo/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/favicon.ico',
  },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    images: [
      {
        url: OG_IMAGE_URL,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        alt: OG_IMAGE_ALT,
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [OG_IMAGE_URL],
    creator: TWITTER_CREATOR,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLdStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        "url": `${SITE_URL}/`,
        "name": SITE_NAME,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        "url": `${SITE_URL}/`,
        "name": SITE_NAME,
        "inLanguage": "en",
        "publisher": { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#software`,
        "url": `${SITE_URL}/`,
        "name": SITE_NAME,
        "description": DEFAULT_DESCRIPTION,
        "applicationCategory": "EducationalApplication",
        "operatingSystem": "All",
        "browserRequirements": "Requires JavaScript. Requires HTML5.",
        "provider": { "@id": `${SITE_URL}/#organization` },
      }
    ]
  };

  return (
    <html
      lang="en"
      // theme-init.js (public/theme-init.js) sets the `dark` class before
      // React hydrates, which will differ from the server-rendered markup.
      // That's expected here, so hydration warnings for this attribute
      // are suppressed rather than "fixed."
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Loaded as an external same-origin script (not inline) so CSP
            can allow the same-origin bootstrap script while keeping the rest
            of the policy restrictive. Mirrors the exact logic in Navbar's
            theme-init effect (same 'theme' localStorage key, same system-
            preference fallback) so the class it sets is never wrong or out
            of sync with what Navbar computes. */}
        <script src="/theme-init.js" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdStructuredData) }}
        />
      </head>
      <body
        // Browser extensions (e.g. Grammarly) inject attributes such as
        // data-new-gr-c-s-check-loaded and data-gr-ext-installed onto <body>
        // before React hydrates. suppressHydrationWarning only ignores
        // attribute mismatches directly on <body> itself; descendants are
        // still strictly checked during hydration.
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-white dark:bg-[#060816] relative"
      >
        {/* Skip-to-content link for keyboard and screen reader users */}
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>

        {/* Full Page Border Glow */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">

        </div>
        <LanguageProvider>
          <ServiceWorkerIntegrity />
          <main id="main-content" tabIndex={-1} className="outline-none flex-1">
            {children}
          </main>
        </LanguageProvider>
        <Analytics />
        <SpeedInsights />
        <GoogleTagScripts />
      </body>
    </html>
  );
}
