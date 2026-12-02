import Link from "next/link";
import { Home, ArrowRight, Sparkles, PhoneCall } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function NotFound() {
  return (
    <main className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-gradient-to-b from-[#F7FBFF] to-white">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200/80 shadow-card p-8 sm:p-10 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EBF6FE] text-[#0E5E99] flex items-center justify-center mb-5">
          <Sparkles className="w-7 h-7" />
        </div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#0E5E99]">
          Error 404 · Page Not Found
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B2540] mt-2">
          Oops, this page isn&apos;t available
        </h1>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          The page you are looking for may have moved. Explore our dry cleaning services, view Before &amp; After transformations, or book a doorstep pickup in Bhilwara.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0B2540] hover:bg-[#163A5C] text-white text-sm font-bold transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Go to Homepage</span>
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-[#38A8F5] text-[#0B2540] hover:bg-[#EBF6FE] text-sm font-bold transition-colors"
          >
            <span>Explore Services</span>
            <ArrowRight className="w-4 h-4 text-[#0E5E99]" />
          </Link>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <a
            href={`tel:+${siteConfig.whatsapp}`}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#0E5E99] hover:underline"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Need help? Call +91 80058 17455</span>
          </a>
        </div>
      </div>
    </main>
  );
}
