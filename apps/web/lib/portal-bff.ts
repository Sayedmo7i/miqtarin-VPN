import { NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api-client";
import type { BffHandlerOptions } from "@/lib/bff-handlers";
import { resolveHostOrigin } from "@/lib/host-routing";
import {
  buildSessionCookieOptions,
  CUSTOMER_COOKIE_NAME,
  decryptSession,
  isRequestSecure,
  parseCookieValue,
  validateMutatingOrigin,
} from "@/lib/session";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, private",
} as const;

type PortalMethod = "GET" | "POST";

interface PortalRouteRule {
  method: PortalMethod;
  path: string;
  upstreamPath: string;
  pickBody?: (body: Record<string, unknown>) => Record<string, unknown>;
}

const PORTAL_ALLOWLIST: readonly PortalRouteRule[] = [
  { method: "GET", path: "me", upstreamPath: "/api/me" },
  { method: "GET", path: "wallet", upstreamPath: "/api/wallet" },
  { method: "GET", path: "packages", upstreamPath: "/api/packages" },
  { method: "GET", path: "gateways", upstreamPath: "/api/payment-gateways" },
  { method: "GET", path: "recharges", upstreamPath: "/api/recharges" },
  {
    method: "POST",
    path: "recharges",
    upstreamPath: "/api/recharges",
    pickBody: (body) => ({
      amount: body.amount,
      gateway_code: body.gateway_code,
      sender_detail: body.sender_detail,
    }),
  },
  {
    method: "POST",
    path: "store/purchase",
    upstreamPath: "/api/store/purchase",
    pickBody: (body) => ({
      package_id: body.package_id,
    }),
  },
  { method: "GET", path: "entitlements", upstreamPath: "/api/entitlements" },
  {
    method: "GET",
    path: "export-profile",
    upstreamPath: "/api/export-profile",
  },
];

function sanitizeSegments(rawSegments: string[]): string | null {
  if (!Array.isArray(rawSegments) || rawSegments.length === 0) {
    return null;
  }

  const cleaned: string[] = [];
  for (const segment of rawSegments) {
    if (
      typeof segment !== "string" ||
      segment.length === 0 ||
      segment === "." ||
      segment === ".." ||
      segment.includes("/") ||
      segment.includes("\\") ||
      segment.includes("?") ||
      segment.includes("#")
    ) {
      return null;
    }
    const lower = segment.toLowerCase();
    if (
      lower.includes("%2f") ||
      lower.includes("%5c") ||
      lower.includes("%2e")
    ) {
      return null;
    }
    cleaned.push(segment);
  }

  return cleaned.join("/");
}

function clearCustomerSessionCookie(
  request: Request,
  response: NextResponse,
): void {
  const cookieOpts = buildSessionCookieOptions(
    "customer",
    isRequestSecure(request),
    0,
  );
  response.cookies.set(cookieOpts.name, "", {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: cookieOpts.sameSite,
    path: cookieOpts.path,
    maxAge: 0,
  });
}

function stripSensitiveFields(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripSensitiveFields);
  }
  if (typeof value === "object" && value !== null) {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      if (
        key === "token" ||
        key === "plainTextToken" ||
        key === "webhook_secret"
      ) {
        continue;
      }
      out[key] = stripSensitiveFields(item);
    }
    return out;
  }
  return value;
}

export async function handlePortalBff(
  request: Request,
  rawSegments: string[],
  options: BffHandlerOptions = {},
): Promise<NextResponse> {
  const url = new URL(request.url);
  const { origin } = resolveHostOrigin({
    hostHeader: request.headers.get("host") ?? url.host,
    forwardedHostHeader: request.headers.get("x-forwarded-host"),
    queryHostOverride: url.searchParams.get("host"),
    headerHostOverride: request.headers.get("x-mq-host"),
  });

  if (origin !== "customer") {
    return NextResponse.json(
      { message: "Not Found" },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const csrf = validateMutatingOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json(
      { message: csrf.reason },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const normalizedPath = sanitizeSegments(rawSegments);
  const method = request.method.toUpperCase();
  const rule = normalizedPath
    ? PORTAL_ALLOWLIST.find(
        (entry) => entry.method === method && entry.path === normalizedPath,
      )
    : undefined;

  if (!rule) {
    return NextResponse.json(
      { message: "Not Found" },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const rawCookie = parseCookieValue(
    request.headers.get("cookie"),
    CUSTOMER_COOKIE_NAME,
  );
  const session = await decryptSession(
    rawCookie,
    "customer",
    options.secretOverride,
  );

  if (!session) {
    const unauthorized = NextResponse.json(
      { message: "Unauthenticated." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
    if (rawCookie) {
      clearCustomerSessionCookie(request, unauthorized);
    }
    return unauthorized;
  }

  const upstreamHeaders = new Headers({
    Accept: "application/json",
    Authorization: `Bearer ${session.token}`,
  });

  let forwardBody: string | undefined;
  if (method === "POST") {
    const rawBody = await request.text();
    let parsedBody: Record<string, unknown> = {};
    if (rawBody.trim().length > 0) {
      try {
        const decoded = JSON.parse(rawBody) as unknown;
        if (
          typeof decoded !== "object" ||
          decoded === null ||
          Array.isArray(decoded)
        ) {
          return NextResponse.json(
            { message: "Malformed JSON request body." },
            { status: 400, headers: NO_STORE_HEADERS },
          );
        }
        parsedBody = decoded as Record<string, unknown>;
      } catch {
        return NextResponse.json(
          { message: "Malformed JSON request body." },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
    }
    const payload = rule.pickBody ? rule.pickBody(parsedBody) : parsedBody;
    forwardBody = JSON.stringify(payload);
    upstreamHeaders.set("Content-Type", "application/json");
  }

  const upstreamUrl = `${getApiBaseUrl()}${rule.upstreamPath}`;
  const fetchFn = options.fetchImpl ?? fetch;

  let upstreamRes: Response;
  try {
    upstreamRes = await fetchFn(upstreamUrl, {
      method,
      headers: upstreamHeaders,
      body: forwardBody,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { message: "تعذر الاتصال بخادم البوابة." },
      { status: 502, headers: NO_STORE_HEADERS },
    );
  }

  if (upstreamRes.status === 401) {
    const unauthorized = NextResponse.json(
      { message: "انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
    clearCustomerSessionCookie(request, unauthorized);
    return unauthorized;
  }

  const rawText = await upstreamRes.text();
  if (!rawText) {
    return NextResponse.json(
      {},
      { status: upstreamRes.status, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const parsed = JSON.parse(rawText) as unknown;
    return NextResponse.json(stripSensitiveFields(parsed), {
      status: upstreamRes.status,
      headers: NO_STORE_HEADERS,
    });
  } catch {
    return NextResponse.json(
      { message: "استجابة غير متوقعة من الخادم." },
      { status: 502, headers: NO_STORE_HEADERS },
    );
  }
}
