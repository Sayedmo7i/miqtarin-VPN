export class AdminProxyError extends Error {
  readonly status: number;
  readonly errors?: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "AdminProxyError";
    this.status = status;
    this.errors = errors;
  }
}

export interface AdminFetchOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  onUnauthorized?: () => void;
}

export async function adminFetch<T>(
  path: string,
  options: AdminFetchOptions = {},
): Promise<T> {
  const cleanPath = path.replace(/^\/+/, "");
  const method = options.method ?? "GET";

  const headers = new Headers({
    Accept: "application/json",
  });

  let serializedBody: string | undefined;
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    serializedBody = JSON.stringify(options.body);
  }

  const response = await fetch(`/api/admin-proxy/${cleanPath}`, {
    method,
    headers,
    body: serializedBody,
    credentials: "same-origin",
    cache: "no-store",
    signal: options.signal,
  });

  if (response.status === 401) {
    options.onUnauthorized?.();
    throw new AdminProxyError(
      401,
      "انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً.",
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const rawText = await response.text();
  let parsed: Record<string, unknown> | null = null;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const message =
      (parsed && typeof parsed.message === "string" && parsed.message) ||
      `تعذر إتمام الطلب (${response.status}).`;
    const errors =
      parsed &&
      typeof parsed.errors === "object" &&
      parsed.errors !== null &&
      !Array.isArray(parsed.errors)
        ? (parsed.errors as Record<string, string[]>)
        : undefined;
    throw new AdminProxyError(response.status, message, errors);
  }

  return (parsed ?? {}) as T;
}

export function formatCairoDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace("T", " ");
  }
}

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) {
    return "—";
  }
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function formatGatewayLabel(code: string): string {
  switch (code) {
    case "vodafone_cash":
      return "فودافون كاش";
    case "instapay":
      return "إنستاباي";
    default:
      return code;
  }
}

export function formatPlatformLabel(platform: string): string {
  switch (platform) {
    case "android":
      return "Android";
    case "windows":
      return "Windows";
    case "ios_guide":
      return "دليل iOS";
    default:
      return platform;
  }
}
