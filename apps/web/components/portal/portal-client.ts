export class PortalApiError extends Error {
  readonly status: number;
  readonly errors?: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "PortalApiError";
    this.status = status;
    this.errors = errors;
  }
}

export interface PortalRequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
  onUnauthorized?: () => void;
}

export async function portalRequest<T>(
  path: string,
  options: PortalRequestOptions = {},
): Promise<T> {
  const cleanPath = path.replace(/^\/+/, "");
  const headers = new Headers({
    Accept: "application/json",
  });

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`/api/portal/${cleanPath}`, {
    method: options.method ?? "GET",
    headers,
    credentials: "same-origin",
    cache: "no-store",
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  let parsed: Record<string, unknown> | null = null;
  if (text) {
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      parsed = null;
    }
  }

  if (response.status === 401) {
    options.onUnauthorized?.();
  }

  if (!response.ok) {
    const message =
      (parsed && typeof parsed.message === "string" && parsed.message) ||
      "تعذر إتمام الطلب. حاول مرة أخرى.";
    const errors =
      parsed &&
      typeof parsed.errors === "object" &&
      parsed.errors !== null &&
      !Array.isArray(parsed.errors)
        ? (parsed.errors as Record<string, string[]>)
        : undefined;
    throw new PortalApiError(response.status, message, errors);
  }

  return (parsed ?? {}) as T;
}

export function formatPortalInt(value: number): string {
  return new Intl.NumberFormat("ar-EG-u-nu-latn", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatPortalDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function remainingDaysFromIso(endsAt: string | null | undefined): number {
  if (!endsAt) return 0;
  const end = new Date(endsAt).getTime();
  if (Number.isNaN(end)) return 0;
  const diff = end - Date.now();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function gatewayDisplayName(gatewayCode: string): string {
  if (gatewayCode.startsWith("vodafone_cash")) return "فودافون كاش";
  if (gatewayCode.startsWith("instapay")) return "إنستاباي";
  return gatewayCode;
}

export function maskVlessUri(uri: string): string {
  const withoutScheme = uri.replace(/^vless:\/\//i, "");
  const atIndex = withoutScheme.indexOf("@");
  if (atIndex === -1) {
    return "vless://••••••••••••••••••••••••••••••••";
  }
  const rest = withoutScheme.slice(atIndex + 1);
  const hashIndex = rest.indexOf("#");
  const fragment = hashIndex >= 0 ? rest.slice(hashIndex) : "";
  return `vless://••••••••-••••-••••-••••-••••••••••••@•••••••${fragment}`;
}
