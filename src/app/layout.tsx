import type { Metadata } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import "./globals.css";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Navbar } from "@/components/Navbar";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { siteConfig } from "@/config/site";

const jakarta = localFont({
  src: "./fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

const baseUrl = siteConfig.url.replace(/\/$/, "");
const rawGtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-W2TJGP88";
const gtmId = /^GTM-[A-Z0-9]+$/i.test(rawGtmId) ? rawGtmId : null;
const rawGaId = process.env.NEXT_PUBLIC_GA_ID?.trim();
const gaId = rawGaId && /^G-[A-Z0-9]+$/i.test(rawGaId) ? rawGaId : null;

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Balaji Dry Cleaners — Premium Dry Cleaning & Laundry in Bhilwara",
    template: "%s | Balaji Dry Cleaners Bhilwara",
  },
  description:
    "Bhilwara's trusted dry cleaning experts in RK Colony. Professional fabric care for suits, bridal lehengas, sarees, sherwanis, winter jackets, blankets & curtains with free doorstep pickup.",
  keywords: [
    "Balaji Dry Cleaners",
    "Dry Cleaner Bhilwara",
    "Dry Cleaning RK Colony Bhilwara",
    "Best Dry Cleaners in Bhilwara",
    "Laundry Service Bhilwara",
    "Doorstep Laundry Bhilwara",
    "Suit dry cleaning Bhilwara",
    "Saree dry cleaning Bhilwara",
    "Lehenga dry cleaning Bhilwara",
    "Sherwani dry cleaning Bhilwara",
    "Steam ironing Bhilwara",
    "Winter jacket dry cleaning Bhilwara",
    "Rajai Kambal dry cleaning Bhilwara",
    "Curtain dry cleaning Bhilwara",
    "Dry cleaner near me Bhilwara",
  ],
  authors: [{ name: "Balaji Dry Cleaners" }],
  creator: "Balaji Dry Cleaners",
  publisher: "Balaji Dry Cleaners",
  manifest: "/manifest.webmanifest",
  formatDetection: {
    email: false,
    address: true,
    telephone: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png" },
      { url: "/logo.png", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png" }],
  },
  openGraph: {
    title: "Balaji Dry Cleaners — Premium Dry Cleaning in Bhilwara",
    description:
      "Spotless dry cleaning & fabric care in RK Colony, Bhilwara. Suits, sarees, lehengas, winter wear and doorstep pickup.",
    url: baseUrl,
    siteName: "Balaji Dry Cleaners",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Balaji Dry Cleaners — Spotless Garment Care in RK Colony, Bhilwara",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Balaji Dry Cleaners — Premium Dry Cleaning in Bhilwara",
    description:
      "Bhilwara's trusted dry cleaning experts in RK Colony. Spotless clothes, delicate garment care & doorstep pickup.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "google23330603835b00c2",
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || undefined,
  },
  other: {
    "geo.region": "IN-RJ",
    "geo.placename": "Bhilwara",
    "geo.position": `${siteConfig.address.coordinates.lat};${siteConfig.address.coordinates.lng}`,
    ICBM: `${siteConfig.address.coordinates.lat}, ${siteConfig.address.coordinates.lng}`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} h-full antialiased scroll-smooth`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col relative pt-20">
        {gtmId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`}
              strategy="afterInteractive"
            />
            <Script id="google-tag-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());${gaId ? ` gtag('config', '${gaId}');` : ""}`}
            </Script>
          </>
        ) : gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        ) : null}
        <ScrollProgress />
        <Navbar />
        {children}
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
