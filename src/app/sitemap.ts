import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getCachedPublicWorks } from "@/lib/worksCached";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url.replace(/\/$/, "");

  let workLastMod = new Date("2026-11-28T14:11:17.000Z");
  try {
    const works = await getCachedPublicWorks();
    const dates = works
      .map((w) => new Date(w.updated_at || w.created_at).getTime())
      .filter((t) => !Number.isNaN(t));
    if (dates.length > 0) {
      workLastMod = new Date(Math.max(...dates));
    }
  } catch {
    // Fallback to known latest work timestamp
  }

  return [
    {
      url: baseUrl,
      lastModified: new Date("2026-12-02T00:00:00.000Z"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date("2026-12-02T00:00:00.000Z"),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/work`,
      lastModified: workLastMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
}
