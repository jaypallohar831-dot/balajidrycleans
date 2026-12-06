/**
 * POST /api/admin/auth/login
 * ───────────────────────────
 * Rate-limited admin login initiator.
 * Sends a Supabase OTP / Magic Link email without issuing any session cookie
 * until the link or 6-digit code is verified.
 */

import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isAdminEmail } from "@/lib/auth";
import { ADMIN_COOKIE_NAME, createAdminSessionToken } from "@/lib/session";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { ok, fail, ERRORS } from "@/lib/response";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const allowed = await checkRateLimit(ip, "admin-login");
    if (!allowed) {
      return ERRORS.RATE_LIMIT();
    }

    const body = await request.json();
    const email = body?.email;

    if (!email || typeof email !== "string") {
      return fail("VALIDATION_ERROR", "Email address is required.", 422);
    }

    const cleanEmail = email.trim().toLowerCase();

    // Authorization check against ADMIN_EMAILS allowlist
    if (!isAdminEmail(cleanEmail)) {
      return fail(
        "FORBIDDEN",
        "Your email is not on the authorized admin list.",
        403
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const isMock =
      !supabaseUrl ||
      !supabaseAnonKey ||
      supabaseUrl.includes("YOUR_PROJECT");

    // Local mock dev mode ONLY (strictly disabled in production)
    if (isMock) {
      if (process.env.NODE_ENV === "production") {
        return fail("SERVER_ERROR", "Authentication service is not configured.", 500);
      }

      const sessionToken = await createAdminSessionToken(cleanEmail);
      if (!sessionToken) {
        return fail("SERVER_ERROR", "Failed to initialize admin session.", 500);
      }

      const res = ok(
        {
          otpRequired: false,
          message: "Dev login successful! Opening dashboard...",
          email: cleanEmail,
        },
        200
      );

      res.cookies.set({
        name: ADMIN_COOKIE_NAME,
        value: sessionToken,
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      return res;
    }

    // Real Supabase Magic Link + 6-digit OTP send (fail closed on error, NO pre-verified cookie)
    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const origin = request.nextUrl.origin;
    const { error } = await authClient.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        emailRedirectTo: `${origin}/admin/auth/callback`,
      },
    });

    if (error) {
      console.error("[AdminAuth:OTP_ERROR]", error.message);
      return fail(
        "AUTH_FAILED",
        "Could not send verification email right now. Please try again shortly.",
        500
      );
    }

    return ok(
      {
        otpRequired: true,
        message: "Verification link & 6-digit code sent to your email. Check your inbox to complete sign-in.",
        email: cleanEmail,
      },
      200
    );
  } catch (err) {
    console.error("[AdminAuth:EXCEPTION]", err);
    return fail("SERVER_ERROR", "Login request failed. Please try again.", 500);
  }
}
