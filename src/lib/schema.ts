import { siteConfig } from "@/config/site";
import type { WorkItem } from "@/lib/worksStore";

const baseUrl = siteConfig.url.replace(/\/$/, "");

export function getOrganizationAndLocalBusinessSchema() {
  return {
    "@type": "DryCleaningOrLaundry",
    "@id": `${baseUrl}/#localbusiness`,
    name: siteConfig.name,
    legalName: "Balaji Dry Cleans",
    alternateName: [
      "Balaji Dry Cleans",
      "Balaji Drycleaners Bhilwara",
      "Balaji Laundry Bhilwara",
      "Balaji Dry Cleaning RK Colony",
    ],
    description: siteConfig.description,
    image: `${baseUrl}/og-image.jpg`,
    logo: {
      "@type": "ImageObject",
      url: `${baseUrl}/logo.png`,
      width: 512,
      height: 512,
    },
    telephone: `+${siteConfig.whatsapp}`,
    url: baseUrl,
    mainEntityOfPage: baseUrl,
    sameAs: [
      `https://www.instagram.com/${siteConfig.instagram}/`,
      siteConfig.address.mapsUrl,
      siteConfig.justdial,
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: `+${siteConfig.whatsapp}`,
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.line1,
      addressLocality: "Bhilwara",
      addressRegion: "Rajasthan",
      postalCode: siteConfig.address.pincode,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.address.coordinates.lat,
      longitude: siteConfig.address.coordinates.lng,
    },
    hasMap: siteConfig.address.mapsUrl,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "09:00",
        closes: "20:30",
      },
    ],
    priceRange: "₹₹",
    paymentAccepted: "Cash, UPI, Google Pay, PhonePe, Paytm",
    currenciesAccepted: "INR",
    areaServed: [
      { "@type": "AdministrativeArea", name: "Bhilwara" },
      { "@type": "Place", name: "RK Colony, Bhilwara" },
      { "@type": "Place", name: "Patel Nagar, Bhilwara" },
      { "@type": "Place", name: "Shastri Nagar, Bhilwara" },
      { "@type": "Place", name: "Subhash Nagar, Bhilwara" },
      { "@type": "Place", name: "Azad Nagar, Bhilwara" },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Dry Cleaning & Laundry Services in Bhilwara",
      itemListElement: siteConfig.services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.description,
          provider: { "@id": `${baseUrl}/#localbusiness` },
          areaServed: "Bhilwara, Rajasthan",
        },
      })),
    },
  };
}

export function getWebsiteSchema() {
  return {
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    url: baseUrl,
    name: "Balaji Dry Cleaners — Official Website",
    alternateName: "Balaji Dry Cleans Official Website",
    inLanguage: "en-IN",
    publisher: {
      "@id": `${baseUrl}/#localbusiness`,
    },
  };
}

export function getBreadcrumbSchema(
  items: Array<{ name: string; url: string }>,
  idSuffix = "breadcrumbs"
) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${baseUrl}/#${idSuffix}`,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function getHomeSchemaGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      getOrganizationAndLocalBusinessSchema(),
      getWebsiteSchema(),
      {
        "@type": "WebPage",
        "@id": `${baseUrl}/#webpage`,
        url: baseUrl,
        name: "Balaji Dry Cleaners — Premium Dry Cleaning & Laundry in Bhilwara",
        isPartOf: { "@id": `${baseUrl}/#website` },
        about: { "@id": `${baseUrl}/#localbusiness` },
        inLanguage: "en-IN",
      },
      {
        "@type": "FAQPage",
        "@id": `${baseUrl}/#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Do you offer doorstep pickup and delivery in Bhilwara?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes, Balaji Dry Cleaners provides convenient doorstep pickup and delivery across RK Colony, Patel Nagar, Shastri Nagar, Subhash Nagar, and surrounding Bhilwara neighborhoods.",
            },
          },
          {
            "@type": "Question",
            name: "What items can I get dry cleaned at Balaji Dry Cleaners?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "We specialize in suits, blazers, sherwanis, heavy bridal lehengas, delicate silk sarees, winter jackets, quilts, blankets, and window curtains.",
            },
          },
          {
            "@type": "Question",
            name: "How much time does dry cleaning take?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Standard dry cleaning service takes 24 to 48 hours. Express urgent processing is also available upon request.",
            },
          },
          {
            "@type": "Question",
            name: "Can tough stains like oil, curry, or ink be safely removed?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes, our certified fabric technicians use imported non-bleaching solvents and spot-treatment equipment to gently treat tough stains without harming delicate fibers or colors.",
            },
          },
          {
            "@type": "Question",
            name: "How do I schedule a pickup?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "You can book directly via our online booking form on this website or message us on WhatsApp at +91 80058 17455.",
            },
          },
        ],
      },
      getBreadcrumbSchema([{ name: "Home", url: baseUrl }], "home-breadcrumbs"),
    ],
  };
}

export function getServicesSchemaGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      getOrganizationAndLocalBusinessSchema(),
      getWebsiteSchema(),
      {
        "@type": "WebPage",
        "@id": `${baseUrl}/services#webpage`,
        url: `${baseUrl}/services`,
        name: "Dry Cleaning & Laundry Services in Bhilwara | Balaji Dry Cleaners",
        isPartOf: { "@id": `${baseUrl}/#website` },
        about: { "@id": `${baseUrl}/#localbusiness` },
        breadcrumb: { "@id": `${baseUrl}/#services-breadcrumbs` },
        inLanguage: "en-IN",
      },
      ...siteConfig.services.map((svc) => ({
        "@type": "Service",
        "@id": `${baseUrl}/services#${svc.id}`,
        serviceType: svc.title,
        name: svc.title,
        description: svc.description,
        provider: { "@id": `${baseUrl}/#localbusiness` },
        areaServed: {
          "@type": "City",
          name: "Bhilwara",
        },
      })),
      getBreadcrumbSchema(
        [
          { name: "Home", url: baseUrl },
          { name: "Services", url: `${baseUrl}/services` },
        ],
        "services-breadcrumbs"
      ),
    ],
  };
}

export function getWorkSchemaGraph(works: WorkItem[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      getOrganizationAndLocalBusinessSchema(),
      getWebsiteSchema(),
      {
        "@type": "CollectionPage",
        "@id": `${baseUrl}/work#webpage`,
        url: `${baseUrl}/work`,
        name: "Our Work · Before & After Showcase | Balaji Dry Cleaners Bhilwara",
        isPartOf: { "@id": `${baseUrl}/#website` },
        about: { "@id": `${baseUrl}/#localbusiness` },
        breadcrumb: { "@id": `${baseUrl}/#work-breadcrumbs` },
        inLanguage: "en-IN",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: works.map((item, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: item.title,
            description: item.description,
            image: item.after_image.startsWith("http")
              ? item.after_image
              : `${baseUrl}${item.after_image}`,
          })),
        },
      },
      getBreadcrumbSchema(
        [
          { name: "Home", url: baseUrl },
          { name: "Our Work", url: `${baseUrl}/work` },
        ],
        "work-breadcrumbs"
      ),
    ],
  };
}
