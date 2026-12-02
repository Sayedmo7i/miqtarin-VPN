const DEFAULT_REDIRECT = "/portal";

const ALLOWED_PREFIXES = ["/portal", "/packages", "/download", "/guides"] as const;

function isAllowedPathname(pathname: string): boolean {
  return ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function sanitizeSafeRedirect(
  raw: string | string[] | null | undefined,
  fallback = DEFAULT_REDIRECT,
): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") {
    return fallback;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return fallback;
  }

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(trimmed) ||
    /^\/[%\\]/i.test(trimmed) ||
    trimmed.includes("://") ||
    /^[a-zA-Z][a-zA-Z\d+.-]*:/i.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "https://internal.invalid");
    if (
      parsed.origin !== "https://internal.invalid" ||
      parsed.username !== "" ||
      parsed.password !== ""
    ) {
      return fallback;
    }

    if (!isAllowedPathname(parsed.pathname)) {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
