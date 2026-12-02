import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  Shirt,
  Crown,
  Layers,
  Home,
  WashingMachine,
  MessageCircle,
  CalendarCheck,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { siteConfig, getWhatsAppLink } from "@/config/site";
import { getServicesSchemaGraph } from "@/lib/schema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Footer } from "@/components/Footer";

const baseUrl = siteConfig.url.replace(/\/$/, "");

export const metadata: Metadata = {
  title: {
    absolute: "Dry Cleaning & Laundry Services in Bhilwara | Balaji Dry Cleaners",
  },
  description:
    "Explore complete fabric care & dry cleaning services at Balaji Dry Cleaners, RK Colony, Bhilwara: bridal lehengas, silk sarees, suits, winter wear, blankets, curtains, and doorstep pickup.",
  alternates: {
    canonical: `${baseUrl}/services`,
  },
  openGraph: {
    title: "Dry Cleaning & Laundry Services in Bhilwara | Balaji Dry Cleaners",
    description:
      "Professional dry cleaning, Italian steam press, stain removal, and free doorstep pickup across RK Colony, Patel Nagar, and Shastri Nagar, Bhilwara.",
    url: `${baseUrl}/services`,
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

const SERVICE_ICONS = {
  Shirt,
  Crown,
  Layers,
  Home,
  WashingMachine,
  Sparkles,
} as const;

const SERVICE_GALLERY: Record<string, { src: string; alt: string }> = {
  "suit-blazer-sherwani": {
    src: "/real/real-26.jpg",
    alt: "Crisp folded formal shirt and blazer care at Balaji Dry Cleaners Bhilwara",
  },
  "saree-lehenga-ghagra": {
    src: "/real/real-37.jpg",
    alt: "Bridal lehenga and zari stone embroidery cleaned safely at Balaji Dry Cleaners",
  },
  "sweater-jacket-shawl": {
    src: "/real/real-08.jpg",
    alt: "Festive ethnic kurta and seasonal garment steam finishing",
  },
  "rajai-kambal-parde": {
    src: "/real/real-14.jpg",
    alt: "Deep vacuum extraction upholstery and home fabric cleaning",
  },
  "daily-wash-iron": {
    src: "/real/real-29.jpg",
    alt: "White formal trousers finished with razor-sharp knife crease",
  },
  "stain-removal": {
    src: "/real/real-44.jpg",
    alt: "Pure organza saree delicate border restoration and hanger delivery",
  },
};

const SERVICE_AREAS = [
  "RK Colony",
  "Patel Nagar",
  "Shastri Nagar",
  "Subhash Nagar",
  "Azad Nagar",
  "Pur Road",
  "Bapu Nagar",
  "Chittorgarh Road",
];

export default function ServicesPage() {
  const schema = getServicesSchemaGraph();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      {/* Hero Header */}
      <section className="pt-24 sm:pt-32 pb-10 sm:pb-14 px-4 sm:px-6 bg-gradient-to-b from-[#0B2540] via-[#0F355A] to-[#F8FAFC] text-white">
        <div className="max-w-5xl mx-auto text-center">
          <div className="flex justify-center mb-3 sm:mb-4">
            <Breadcrumbs
              variant="dark"
              items={[{ label: "Home", href: "/" }, { label: "Services" }]}
            />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#A5D8FB] text-[11px] sm:text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#38A8F5]" />
            <span>RK Colony, Bhilwara · Doorstep Pickup</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Dry Cleaning &amp; Laundry{" "}
            <span className="text-[#38A8F5]">Services in Bhilwara</span>
          </h1>

          <p className="mt-3 text-xs sm:text-base lg:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed">
            Every fabric demands specialized solvent chemistry, pH-balanced spotting, and temperature-controlled Italian steam pressing. Explore all garment and home care services at Balaji Dry Cleaners.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/#pickup"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#38A8F5] hover:bg-[#1B96E6] text-[#0B2540] font-bold text-xs sm:text-sm shadow-md transition-all"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Book Doorstep Pickup</span>
            </Link>
            <Link
              href="/work"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs sm:text-sm transition-all"
            >
              <span>See Before &amp; After Proof</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Detailed Services Grid */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {siteConfig.services.map((service) => {
            const Icon = SERVICE_ICONS[service.icon] || Sparkles;
            const media = SERVICE_GALLERY[service.id];
            const waHref = getWhatsAppLink(service.inquiry);

            return (
              <article
                key={service.id}
                id={service.id}
                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {media && (
                    <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden">
                      <Image
                        src={media.src}
                        alt={media.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="p-5 sm:p-7">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-[#EBF6FE] text-[#0E5E99] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2540]">
                        {service.title}
                      </h2>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 sm:px-7 sm:pb-7 pt-2 flex flex-wrap items-center gap-2.5">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-[#0B2540] hover:bg-[#163A5C] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#38A8F5]" />
                    <span>Inquire on WhatsApp</span>
                  </a>
                  <Link
                    href="/#pickup"
                    className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-[#0B2540] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Schedule Pickup</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#0E5E99]" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Turnaround & Local Area Section */}
        <section className="mt-10 sm:mt-14 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF6FE] text-[#0E5E99] text-xs font-bold border border-[#D2ECFD] mb-3">
                <MapPin className="w-3.5 h-3.5" />
                <span>Bhilwara Local Coverage</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#0B2540]">
                Doorstep Pickup Across Bhilwara Neighborhoods
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Visit our shop at {siteConfig.address.full} or schedule a pickup from home or office. Open Monday to Sunday, 9:00 AM – 8:30 PM.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {SERVICE_AREAS.map((area) => (
                  <span
                    key={area}
                    className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#F7FBFF] border border-[#D2ECFD]">
                <Clock className="w-5 h-5 text-[#0E5E99] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#0B2540]">
                    24–48 Hour Standard Turnaround
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Express urgent dry cleaning is available on request for weddings, business travel, and special functions.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#F7FBFF] border border-[#D2ECFD]">
                <ShieldCheck className="w-5 h-5 text-[#0E5E99] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#0B2540]">
                    Individual Barcode Garment Tagging
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Every garment receives an individual tracking tag upon inspection so embroidery, buttons, and fabric luster stay protected.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
