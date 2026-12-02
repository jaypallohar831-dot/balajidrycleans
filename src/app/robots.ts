import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const ALLOW_PATHS = [
  "/",
  "/services",
  "/work",
  "/real/",
  "/uploads/",
  "/_next/static/",
  "/_next/image",
];

const DISALLOW_PATHS = [
  "/admin/",
  "/api/",
  "/wa",
  "/whatsapp",
  "/map",
  "/location",
  "/ampledia",
];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = siteConfig.url.replace(/\/$/, "");

  const evaluatedAgents = [
    "Googlebot",
    "Googlebot-Image",
    "Google-InspectionTool",
    "Bingbot",
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-SearchBot",
    "PerplexityBot",
    "*",
  ];

  return {
    rules: evaluatedAgents.map((userAgent) => ({
      userAgent,
      allow: ALLOW_PATHS,
      disallow: DISALLOW_PATHS,
    })),
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
