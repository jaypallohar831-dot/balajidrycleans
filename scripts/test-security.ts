import { NextRequest } from "next/server";

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error("  FAIL:", msg);
    process.exit(1);
  }
  console.log("  PASS:", msg);
}

async function main() {
  const env = process.env as Record<string, string | undefined>;
  env.NODE_ENV = "production";
  env.ADMIN_SESSION_SECRET = "super-strong-test-hmac-secret-key-2026";
  env.ADMIN_EMAILS = "owner@balajidrycleans.in";

  const { createAdminSessionToken, verifyAdminSessionToken } = await import(
    "../src/lib/session"
  );
  const { getAuthenticatedAdmin, isAdminEmail } = await import("../src/lib/auth");
  const { verifyTurnstile } = await import("../src/lib/turnstile");

  console.log("── Security Invariants Audit ──");

  // 1. Fail-closed ADMIN_EMAILS in production
  assert(!isAdminEmail("admin@example.com"), "Production rejects fallback admin@example.com");
  assert(isAdminEmail("owner@balajidrycleans.in"), "Production accepts configured ADMIN_EMAILS");

  // 2. Hardcoded Bearer tokens MUST fail in production
  const reqDev = new NextRequest("https://balajidrycleans.vercel.app/api/admin/bookings", {
    headers: { Authorization: "Bearer dev-admin-token" },
  });
  assert((await getAuthenticatedAdmin(reqDev)) === null, "Production rejects Bearer dev-admin-token");

  const reqTest = new NextRequest("https://balajidrycleans.vercel.app/api/admin/bookings", {
    headers: { Authorization: "Bearer test-admin-token" },
  });
  assert((await getAuthenticatedAdmin(reqTest)) === null, "Production rejects Bearer test-admin-token");

  // 3. HMAC Session Signing & Tamper Detection
  const tok = await createAdminSessionToken("owner@balajidrycleans.in");
  assert(Boolean(tok), "createAdminSessionToken mints signed HMAC token");
  const verified = await verifyAdminSessionToken(tok);
  assert(verified?.email === "owner@balajidrycleans.in", "Valid HMAC token verifies cleanly");

  assert(
    (await verifyAdminSessionToken(tok!.slice(0, -4) + "AAAA")) === null,
    "Tampered HMAC signature is rejected"
  );
  assert(
    (await verifyAdminSessionToken("owner@balajidrycleans.in")) === null,
    "Unsigned raw email cookie value is rejected"
  );

  // 4. Turnstile Dummy Token Rejection when Real Secret Exists in Production
  env.TURNSTILE_SECRET_KEY = "0x4AAAAAAA_real_secret_key_sample";
  assert(
    (await verifyTurnstile("dummy-test-token")) === false,
    "Production rejects dummy-test-token when real Turnstile secret is set"
  );
  assert(
    (await verifyTurnstile("1x00000000000000000000AA")) === false,
    "Production rejects 1x000...AA dummy token when real Turnstile secret is set"
  );

  console.log("ALL PRODUCTION SECURITY INVARIANTS VERIFIED (10/10)!");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
