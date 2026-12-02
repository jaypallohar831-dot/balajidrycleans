/**
 * src/lib/worksCached.ts
 * ──────────────────────
 * Next.js 16 cached server fetcher for public work showcase items.
 * Allows Server Components (/, /work, /sitemap.xml) to embed live work data
 * directly into initial SSR HTML without client-side loading waterfalls.
 */

import { cacheLife, cacheTag } from "next/cache";
import { getPublicWorks, type WorkItem } from "@/lib/worksStore";

export async function getCachedPublicWorks(): Promise<WorkItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("works");
  return getPublicWorks();
}
