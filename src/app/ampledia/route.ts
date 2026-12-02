import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";

export function GET() {
  return NextResponse.redirect(siteConfig.developer.instagram, {
    status: 307,
    headers: { "X-Robots-Tag": "noindex, nofollow" },
  });
}
