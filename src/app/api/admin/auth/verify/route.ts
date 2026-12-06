/**
 * POST /api/admin/auth/verify
 * ────────────────────────────
 * Completes admin authentication by verifying either:
 * 1) A 6-digit email OTP code (`{ email, otp }`), OR
 * 2) A Supabase `accessToken` from the magic-link callback (`{ accessToken }`).
 * Only after cryptographic verification against Supabase Auth does this route
 * mint an HMAC-signed HTTP-only admin session cookie.
 */

import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminEmail } from "@/lib/auth";
import {
  ADMIN_COOKIE_NAME,
  LEGACY_ADMIN_COOKIE_NAME,
  createAdminSessionToken,
} from "@/lib/session";
import { getServiceClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { ok, fail, ERRORS } from "@/lib/response";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const allowed = await checkRateLimit(ip, "admin-verify");
    if (!allowed) {
      return ERRORS.RATE_LIMIT();
    }

    const body = await request.json();
    const { email, otp, accessToken } = body as {
      email?: string;
      otp?: string;
      accessToken?: string;
    };

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("YOUR_PROJECT")) {
      return fail("SERVER_ERROR", "Authentication service is not configured.", 500);
    }

    let verifiedEmail: string | undefined;

    if (accessToken && typeof accessToken === "string") {
      // Verify magic link JWT against Supabase Auth
      const db = getServiceClient();
      const {
        data: { user },
        error,
      } = await db.auth.getUser(accessToken.trim());

      if (error || !user?.email) {
        return fail("UNAUTHORIZED", "Invalid or expired sign-in link.", 401);
      }
      verifiedEmail = user.email.toLowerCase();
    } else if (email && otp && typeof email === "string" && typeof otp === "string") {
      const cleanEmail = email.trim().toLowerCase();
      const cleanOtp = otp.trim();

      if (!isAdminEmail(cleanEmail)) {
        return fail("FORBIDDEN", "Access denied for this email.", 403);
      }

      const authClient = createClient(supabaseUrl, supabaseAnonKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      const { data, error } = await authClient.auth.verifyOtp({
        email: cleanEmail,
        token: cleanOtp,
        type: "email",
      });

      if (error || !data?.user?.email) {
        return fail("UNAUTHORIZED", "Invalid or expired verification code.", 401);
      }
      verifiedEmail = data.user.email.toLowerCase();
    } else {
      return fail("VALIDATION_ERROR", "Verification token or OTP code is required.", 422);
    }

    if (!isAdminEmail(verifiedEmail)) {
      return fail("FORBIDDEN", "This account is not authorized for admin access.", 403);
    }

    const sessionToken = await createAdminSessionToken(verifiedEmail);
    if (!sessionToken) {
      return fail("SERVER_ERROR", "Server session signing is not configured.", 500);
    }

    const res = ok(
      {
        message: "Verification successful! Opening dashboard...",
        email: verifiedEmail,
      },
      200
    );

    res.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: sessionToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    // Clear any legacy unsigned cookie if present
    res.cookies.set({
      name: LEGACY_ADMIN_COOKIE_NAME,
      value: "",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return res;
  } catch (err) {
    console.error("[AdminVerify:EXCEPTION]", err);
    return fail("SERVER_ERROR", "Verification failed. Please try again.", 500);
  }
}
