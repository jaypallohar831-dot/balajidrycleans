import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

const baseUrl = siteConfig.url.replace(/\/$/, "");

export const metadata: Metadata = {
  title: {
    absolute: "Our Work · Before & After Dry Cleaning Results | Balaji Dry Cleaners Bhilwara",
  },
  description:
    "Explore actual Before & After dry cleaning results from Balaji Dry Cleaners Bhilwara: bridal lehengas, designer kurtas, organza sarees, formal shirts, and sofa deep cleaning.",
  alternates: {
    canonical: `${baseUrl}/work`,
  },
  openGraph: {
    title: "Our Work (Before & After Showcase) · Balaji Dry Cleaners Bhilwara",
    description:
      "Spotless dry cleaning and delicate fabric care: view actual Before & After transformations in RK Colony, Bhilwara.",
    url: `${baseUrl}/work`,
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Our Work (Before & After Showcase) · Balaji Dry Cleaners Bhilwara",
    description:
      "View real Before & After dry cleaning transformations at Balaji Dry Cleaners Bhilwara.",
    images: ["/og-image.jpg"],
  },
};

export default function WorkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
