"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";

export interface WorkPreviewItem {
  id: string;
  title: string;
  category: string;
  before_image?: string | null;
  after_image: string;
  tag_text?: string | null;
}

export function WorkTeaser({
  initialItems = [],
}: {
  initialItems?: WorkPreviewItem[];
}) {
  const [items, setItems] = useState<WorkPreviewItem[]>(initialItems);
  const [activeViews, setActiveViews] = useState<Record<string, "after" | "before">>({});

  useEffect(() => {
    if (initialItems.length > 0) return;

    fetch("/api/work")
      .then((res) => res.json())
      .then((json) => {
        if (json.ok && Array.isArray(json.data) && json.data.length > 0) {
          setItems(json.data.slice(0, 3));
        }
      })
      .catch((err) => console.error("Work teaser load failed:", err));
  }, [initialItems.length]);

  if (items.length === 0) return null;

  return (
    <section className="py-10 sm:py-16 md:py-20 bg-gradient-to-b from-white via-sky-50/30 to-white relative overflow-hidden">
      <div className="container-site">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF6FE] text-[#0E5E99] text-[11px] sm:text-xs font-bold mb-2 sm:mb-3 border border-[#D2ECFD]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>PROVEN RESULTS</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-[#0B2540] tracking-tight">
              Before & After Gallery — <span className="text-[#0E5E99]">Real Proof</span>
            </h2>
            <p className="text-xs sm:text-base text-slate-600 mt-1.5 sm:mt-2 max-w-xl">
              Explore our actual dry cleaning and steam press results on designer lehengas, suits, and living room upholstery.
            </p>
          </div>

          <Link
            href="/work"
            className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-[#0B2540] hover:bg-[#163A5C] text-white text-xs sm:text-sm font-bold shadow-sm transition-all hover:scale-105 shrink-0 self-start sm:self-auto"
          >
            <span>View All Work</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#38A8F5]" />
          </Link>
        </div>

        {/* 3 Work Cards Preview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-6">
          {items.map((item) => {
            const currentView = activeViews[item.id] || "after";
            const currentImg =
              currentView === "before" && item.before_image
                ? item.before_image
                : item.after_image;

            const descriptiveAlt = `${item.title} — ${
              currentView === "before" ? "Before treatment" : "After dry cleaning"
            } (${item.category}) at Balaji Dry Cleaners Bhilwara`;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                    <Image
                      src={currentImg}
                      alt={descriptiveAlt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    <div className="absolute top-2 left-2 z-10">
                      <span className="bg-[#0B2540]/95 backdrop-blur-md text-white text-[9.5px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                        {item.category}
                      </span>
                    </div>

                    {item.before_image && (
                      <div className="absolute bottom-2 inset-x-2 flex items-center justify-between z-10">
                        <div className="bg-black/85 backdrop-blur-md p-0.5 rounded-full flex items-center gap-0.5 border border-white/20">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveViews((p) => ({ ...p, [item.id]: "before" }))
                            }
                            className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold transition-all cursor-pointer ${
                              currentView === "before"
                                ? "bg-amber-700 text-white"
                                : "text-slate-200 hover:text-white"
                            }`}
                          >
                            BEFORE
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveViews((p) => ({ ...p, [item.id]: "after" }))
                            }
                            className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold transition-all cursor-pointer ${
                              currentView === "after"
                                ? "bg-emerald-700 text-white"
                                : "text-slate-200 hover:text-white"
                            }`}
                          >
                            AFTER
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 sm:p-5">
                    <h3 className="font-bold text-sm sm:text-base text-[#0B2540] group-hover:text-[#0E5E99] transition-colors line-clamp-1">
                      {item.title}
                    </h3>
                    {item.tag_text && (
                      <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-sky-50 text-[#0E5E99] text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                        <span>{item.tag_text}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3.5 pt-0 sm:p-5 sm:pt-0">
                  <Link
                    href="/work"
                    className="w-full py-1.5 sm:py-2 px-3 rounded-lg sm:rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Full Details & Results</span>
                    <ArrowRight className="w-3 h-3 text-[#0E5E99]" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
