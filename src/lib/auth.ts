/**
 * src/lib/auth.ts — Admin authentication and authorization.
 * ──────────────────────────────────────────────────────────
 * Verifies signed HMAC session cookies or verified Supabase Auth JWTs,
 * and enforces strict ADMIN_EMAILS allowlist (fail-closed in production).
 */

import { cookies } from "next/headers";
import { getServiceClient } from "@/lib/supabase/server";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminSessionToken,
} from "@/lib/session";

export { ADMIN_COOKIE_NAME };

/**
 * Check if a given email is authorized as an administrator.
 * Fails closed in production if ADMIN_EMAILS is missing or empty.
 */
export function isAdminEmail(email?: string | null): boolean {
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

export interface AdminUser {
  email: string;
  id?: string;
}

/**
 * Server-side check for admin identity in server actions and API route handlers.
 * Strictly requires either a valid signed session cookie or a verified Supabase JWT.
 * Dev/test tokens are permitted ONLY when NODE_ENV === "test".
 */
export async function getAuthenticatedAdmin(
  request?: Request
): Promise<AdminUser | null> {
  // 1. Check Authorization Bearer header if passed
  if (request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7).trim();

      // Test-only Bearer token (strictly disabled outside automated test suite)
      if (
        process.env.NODE_ENV === "test" &&
        (token === "dev-admin-token" || token === "test-admin-token")
      ) {
        return { email: "admin@example.com", id: "test-admin-id" };
      }

      // Verify JWT token cryptographically with Supabase Auth
      try {
        const db = getServiceClient();
        const {
          data: { user },
          error,
        } = await db.auth.getUser(token);
        if (!error && user && user.email && isAdminEmail(user.email)) {
          return { email: user.email, id: user.id };
        }
      } catch (err) {
        console.warn("[Auth:BEARER_VERIFY_FAILED]", err);
      }
    }
  }

  // 2. Check signed HTTP-only admin session cookie (App Router)
  try {
    const cookieStore = await cookies();
    const signedCookie = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

    if (signedCookie) {
      const session = await verifyAdminSessionToken(signedCookie);
      if (session && isAdminEmail(session.email)) {
        return { email: session.email };
      }
    }

    // Also verify Supabase auth cookie via Supabase Auth server if present
    for (const cookie of cookieStore.getAll()) {
      if (cookie.name.includes("-auth-token") && cookie.value) {
        try {
          const parsed = JSON.parse(cookie.value);
          const accessToken = Array.isArray(parsed)
            ? parsed[0]
            : parsed?.access_token;
          if (accessToken) {
            const db = getServiceClient();
            const {
              data: { user },
            } = await db.auth.getUser(accessToken);
            if (user && user.email && isAdminEmail(user.email)) {
              return { email: user.email, id: user.id };
            }
          }
        } catch {
          // ignore malformed auth cookie
        }
      }
    }
  } catch (err) {
    console.warn("[Auth:COOKIE_CHECK_ERROR]", err);
  }

  // 3. Automated test runner fallback ONLY (never active in dev or prod)
  if (process.env.NODE_ENV === "test") {
    return { email: "admin@example.com", id: "test-admin" };
  }

  return null;
}
