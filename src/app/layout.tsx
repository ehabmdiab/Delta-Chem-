import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { PRELOADER_BOOT_SCRIPT } from "@/lib/preloader";

import { CANONICAL_ORIGIN, DEFAULT_OG_IMAGE, IS_INDEXABLE_BUILD } from "@/lib/seo";

const latinFont = localFont({
  src: "./fonts/plus-jakarta-sans.woff2",
  variable: "--font-latin",
  display: "swap",
  weight: "400 800",
});

const arabicFont = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-arabic-regular.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-sans-arabic-medium.woff2", weight: "500" },
    { path: "./fonts/ibm-plex-sans-arabic-semibold.woff2", weight: "600" },
    { path: "./fonts/ibm-plex-sans-arabic-bold.woff2", weight: "700" },
  ],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_ORIGIN),
  title: {
    default: "DELTACHEM | Pharma, Vet, Cosmetic & Nutraceutical Raw Materials",
    template: "%s",
  },
  description:
    "Authorized importer and distributor of certified human pharmaceutical, veterinary, cosmetic, and nutraceutical raw materials in Egypt and MENA.",
  applicationName: "DELTACHEM",
  authors: [{ name: "DELTACHEM" }],
  creator: "DELTACHEM",
  publisher: "DELTACHEM Company for Pharmaceutical & Life Science Ingredients",
  alternates: {
    canonical: `${CANONICAL_ORIGIN}/`,
  },
  robots: IS_INDEXABLE_BUILD
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      }
    : {
        index: false,
        follow: false,
        noarchive: true,
        nosnippet: true,
      },
  openGraph: {
    title: "DELTACHEM | Pharma, Vet, Cosmetic & Nutraceutical Raw Materials",
    description:
      "Authorized importer and distributor of certified human pharmaceutical, veterinary, cosmetic, and nutraceutical raw materials in Egypt and MENA.",
    url: `${CANONICAL_ORIGIN}/`,
    siteName: "DELTACHEM",
    locale: "en_US",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "DELTACHEM | Pharma, Vet, Cosmetic & Nutraceutical Raw Materials",
    description:
      "Authorized importer and distributor of certified human pharmaceutical, veterinary, cosmetic, and nutraceutical raw materials in Egypt and MENA.",
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#126537",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${latinFont.variable} ${arabicFont.variable} h-full antialiased`}
    >
      <head>
        <noscript>
          <style>{".dc-pre{display:none!important}"}</style>
        </noscript>
      </head>
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900 selection:bg-teal-600 selection:text-white">
        <Script
          id="dc-preloader-boot"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: PRELOADER_BOOT_SCRIPT }}
        />
        {children}
      </body>
    </html>
  );
}
