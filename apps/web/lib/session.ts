export const CUSTOMER_COOKIE_NAME = "mq_customer_session";
export const ADMIN_COOKIE_NAME = "mq_admin_session";

export const CUSTOMER_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

const DEV_ONLY_FALLBACK_SECRET =
  "muqtaren-dev-only-session-secret-change-in-production-32b";

export type SessionRole = "customer" | "admin";

export interface SessionUser {
  id: number | string;
  username: string;
  is_admin?: boolean;
  created_at?: string | null;
}

export interface SessionPayload {
  token: string;
  user: SessionUser;
  role: SessionRole;
  issuedAt: number;
  expiresAt: number;
}

export interface SessionCookieOptions {
  name: string;
  httpOnly: true;
  secure: boolean;
  sameSite: "lax";
  path: "/";
  maxAge: number;
}

function getSessionSecret(secretOverride?: string): string {
  const configured = secretOverride ?? process.env.SESSION_SECRET;
  if (configured && configured.length >= 32) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET must be configured with at least 32 characters in production.",
    );
  }
  return DEV_ONLY_FALLBACK_SECRET;
}

function toBase64Url(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64url");
}

function fromBase64Url(encoded: string): Uint8Array {
  return new Uint8Array(Buffer.from(encoded, "base64url"));
}

async function deriveAesGcmKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    encoder.encode(secret),
  );
  return globalThis.crypto.subtle.importKey(
    "raw",
    digest,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"],
  );
}

export function getCookieNameForRole(role: SessionRole): string {
  return role === "admin" ? ADMIN_COOKIE_NAME : CUSTOMER_COOKIE_NAME;
}

export function getSessionTtlSeconds(role: SessionRole): number {
  return role === "admin"
    ? ADMIN_SESSION_TTL_SECONDS
    : CUSTOMER_SESSION_TTL_SECONDS;
}

export function createSessionPayload(
  role: SessionRole,
  token: string,
  user: SessionUser,
  nowMs = Date.now(),
): SessionPayload {
  const ttlMs = getSessionTtlSeconds(role) * 1000;
  return {
    role,
    token,
    user,
    issuedAt: nowMs,
    expiresAt: nowMs + ttlMs,
  };
}

export async function encryptSession(
  payload: SessionPayload,
  secretOverride?: string,
): Promise<string> {
  const secret = getSessionSecret(secretOverride);
  const key = await deriveAesGcmKey(secret);
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const ciphertextBuffer = await globalThis.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded,
  );
  const ciphertext = new Uint8Array(ciphertextBuffer);
  return `v1.${toBase64Url(iv)}.${toBase64Url(ciphertext)}`;
}

export async function decryptSession(
  cookieValue: string | undefined | null,
  expectedRole: SessionRole,
  secretOverride?: string,
  nowMs = Date.now(),
): Promise<SessionPayload | null> {
  if (!cookieValue) return null;
  const parts = cookieValue.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") {
    return null;
  }

  try {
    const ivBytes = fromBase64Url(parts[1] ?? "");
    const ctBytes = fromBase64Url(parts[2] ?? "");
    if (ivBytes.byteLength !== 12 || ctBytes.byteLength === 0) {
      return null;
    }

    // Copy into fresh ArrayBuffer-backed Uint8Arrays for strict Web Crypto BufferSource typing
    const iv = new Uint8Array(ivBytes);
    const ciphertext = new Uint8Array(ctBytes);

    const secret = getSessionSecret(secretOverride);
    const key = await deriveAesGcmKey(secret);
    const plainBuffer = await globalThis.crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ciphertext,
    );
    const parsed = JSON.parse(
      new TextDecoder().decode(plainBuffer),
    ) as Partial<SessionPayload>;

    if (
      parsed.role !== expectedRole ||
      typeof parsed.token !== "string" ||
      parsed.token.length === 0 ||
      !parsed.user ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt <= nowMs
    ) {
      return null;
    }

    if (expectedRole === "admin" && parsed.user.is_admin !== true) {
      return null;
    }

    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

export function isRequestSecure(request: Request): boolean {
  if (process.env.NODE_ENV === "production") {
    return true;
  }
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto === "https") {
    return true;
  }
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function buildSessionCookieOptions(
  role: SessionRole,
  secure: boolean,
  maxAge = getSessionTtlSeconds(role),
): SessionCookieOptions {
  return {
    name: getCookieNameForRole(role),
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}

export function validateMutatingOrigin(
  request: Request,
): { ok: true } | { ok: false; reason: string } {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return { ok: true };
  }

  const originHeader = request.headers.get("origin");
  if (!originHeader || originHeader === "null") {
    return { ok: false, reason: "Missing Origin header on mutating request." };
  }

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader);
  } catch {
    return { ok: false, reason: "Malformed Origin header." };
  }

  let requestUrl: URL;
  try {
    requestUrl = new URL(request.url);
  } catch {
    return { ok: false, reason: "Invalid request URL." };
  }

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const hostHeader = request.headers.get("host")?.trim().toLowerCase();
  const expectedHost = forwardedHost || hostHeader || requestUrl.host.toLowerCase();

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const expectedProto = forwardedProto
    ? `${forwardedProto}:`
    : requestUrl.protocol.toLowerCase();

  if (
    parsedOrigin.host.toLowerCase() !== expectedHost ||
    parsedOrigin.protocol.toLowerCase() !== expectedProto
  ) {
    return { ok: false, reason: "Origin mismatch." };
  }

  return { ok: true };
}

export function parseCookieValue(
  cookieHeader: string | null,
  cookieName: string,
): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === cookieName) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}
