import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/session";

function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const rawList =
    process.env.ADMIN_EMAILS ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "admin@example.com,owner@example.com");

  const allowed = rawList
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowed.length === 0) return false;
  return allowed.includes(email.trim().toLowerCase());
}

function withNoIndex(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminApiRoute = pathname.startsWith("/api/admin");

  // Allow login page, OTP callback, and auth endpoints (with explicit X-Robots-Tag noindex)
  if (
    pathname === "/admin/login" ||
    pathname.startsWith("/admin/auth") ||
    pathname.startsWith("/api/admin/auth")
  ) {
    return withNoIndex(NextResponse.next());
  }

  if (!isAdminRoute && !isAdminApiRoute) {
    return NextResponse.next();
  }

  let isAuthorized = false;

  // 1. Test-only Bearer token (strictly disabled outside NODE_ENV === "test")
  const authHeader = request.headers.get("authorization");
  if (
    process.env.NODE_ENV === "test" &&
    (authHeader === "Bearer test-admin-token" ||
      authHeader === "Bearer dev-admin-token")
  ) {
    isAuthorized = true;
  }

  // 2. Cryptographically verify HMAC-signed HTTP-only admin session cookie
  if (!isAuthorized) {
    const signedCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (signedCookie) {
      const session = await verifyAdminSessionToken(signedCookie);
      if (session && isAdminEmail(session.email)) {
        isAuthorized = true;
      }
    }
  }

  if (isAuthorized) {
    return withNoIndex(NextResponse.next());
  }

  // Handle unauthorized response
  if (isAdminApiRoute) {
    return withNoIndex(
      NextResponse.json(
        {
          ok: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Admin login is required. Please sign in.",
          },
        },
        { status: 401 }
      )
    );
  }

  // Redirect unauthorized page visits to /admin/login
  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("redirect", pathname);
  return withNoIndex(NextResponse.redirect(loginUrl));
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
