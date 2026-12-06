/**
 * src/lib/session.ts — Cryptographically signed HMAC-SHA256 admin session tokens.
 * ──────────────────────────────────────────────────────────────────────────────
 * Uses Web Crypto API (crypto.subtle) so it works identically in both
 * Next.js Proxy (Edge/Node) and Route Handlers without third-party JWT deps.
 */

export const ADMIN_COOKIE_NAME = "bdc_admin_session";
export const LEGACY_ADMIN_COOKIE_NAME = "bdc_admin_email";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

// Ephemeral fallback ONLY for local mock dev/test when env secrets aren't configured.
let ephemeralDevSecret: string | null = null;

function getSigningSecret(): string | null {
  const configured =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (configured && configured.length >= 16) {
    return configured;
  }

  // Fail closed in production if neither secret is configured
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  if (!ephemeralDevSecret) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    ephemeralDevSecret = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return ephemeralDevSecret;
}

function toBase64Url(input: Uint8Array | string): string {
  const bytes =
    typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(secret: string, usage: KeyUsage[]): Promise<CryptoKey> {
  const keyData = new TextEncoder().encode(secret);
  return crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    usage
  );
}

export interface AdminSessionPayload {
  email: string;
  exp: number;
  v: 1;
}

/**
 * Mint an HMAC-SHA256 signed session token for an authenticated admin email.
 */
export async function createAdminSessionToken(email: string): Promise<string | null> {
  const secret = getSigningSecret();
  if (!secret) return null;

  const payload: AdminSessionPayload = {
    email: email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    v: 1,
  };

  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const key = await importHmacKey(secret, ["sign"]);
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(encodedPayload)
  );

  return `${encodedPayload}.${toBase64Url(new Uint8Array(signature))}`;
}

/**
 * Verify signature + expiry of an admin session token using constant-time verification.
 */
export async function verifyAdminSessionToken(
  token?: string | null
): Promise<AdminSessionPayload | null> {
  if (!token || typeof token !== "string") return null;

  const secret = getSigningSecret();
  if (!secret) return null;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;

  const encodedPayload = token.slice(0, dotIdx);
  const encodedSig = token.slice(dotIdx + 1);

  try {
    const key = await importHmacKey(secret, ["verify"]);
    const sigBytes = fromBase64Url(encodedSig);
    const sigBuffer = new ArrayBuffer(sigBytes.byteLength);
    new Uint8Array(sigBuffer).set(sigBytes);
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBuffer,
      new TextEncoder().encode(encodedPayload)
    );
    if (!isValid) return null;

    const payloadJson = new TextDecoder().decode(fromBase64Url(encodedPayload));
    const payload = JSON.parse(payloadJson) as Partial<AdminSessionPayload>;

    if (
      payload.v !== 1 ||
      typeof payload.email !== "string" ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }

    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload as AdminSessionPayload;
  } catch {
    return null;
  }
}
