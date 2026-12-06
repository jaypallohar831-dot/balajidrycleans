/**
 * turnstile.ts — Cloudflare Turnstile server-side verification.
 * ──────────────────────────────────────────────────────────────
 * Docs: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

interface TurnstileResult {
  success: boolean;
  "error-codes"?: string[];
}

/**
 * Verify a Turnstile token server-side.
 *
 * Security behavior:
 * - In NODE_ENV === "test": Cloudflare standard dummy tokens pass/fail deterministically.
 * - When real TURNSTILE_SECRET_KEY is configured: ALL dummy tokens are rejected and
 *   Cloudflare siteverify must return success === true.
 * - While TURNSTILE_SECRET_KEY is unconfigured/placeholder: only the client widget's
 *   placeholder token is tolerated alongside server-side Honeypot + IP Rate Limiting.
 */
export async function verifyTurnstile(
  token: string,
  ip?: string | null
): Promise<boolean> {
  if (!token || typeof token !== "string") return false;

  // Deterministic fail tokens always fail in every environment
  if (token === "invalid-turnstile-token" || token === "2x00000000000000000000AB") {
    return false;
  }

  // Test suite tokens strictly restricted to NODE_ENV === "test"
  if (process.env.NODE_ENV === "test") {
    if (token === "dummy-test-token" || token === "1x00000000000000000000AA") {
      return true;
    }
  }

  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const hasRealSecret = Boolean(secret && !secret.startsWith("0x_your_"));

  if (!hasRealSecret) {
    if (process.env.NODE_ENV !== "production") {
      return token === "dummy-test-token" || token === "1x00000000000000000000AA";
    }
    console.warn(
      "[Turnstile:WARN] TURNSTILE_SECRET_KEY is missing or placeholder in production; relying on honeypot + IP rate limit."
    );
    return token === "dummy-test-token";
  }

  // Real secret is configured: reject any placeholder/test token in production
  if (token === "dummy-test-token" || token === "1x00000000000000000000AA") {
    return false;
  }

  try {
    const body = new URLSearchParams({
      secret: secret!,
      response: token,
      ...(ip ? { remoteip: ip } : {}),
    });

    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    if (!res.ok) return false;
    const data = (await res.json()) as TurnstileResult;
    return data.success === true;
  } catch (err) {
    console.error("Turnstile verification failed:", err);
    return false;
  }
}
