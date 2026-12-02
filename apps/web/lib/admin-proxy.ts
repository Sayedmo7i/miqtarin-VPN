import { NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api-client";
import { BffHandlerOptions } from "@/lib/bff-handlers";
import { resolveHostOrigin } from "@/lib/host-routing";
import {
  buildSessionCookieOptions,
  decryptSession,
  getCookieNameForRole,
  isRequestSecure,
  parseCookieValue,
  validateMutatingOrigin,
} from "@/lib/session";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface AllowlistRule {
  pattern: RegExp;
  methods: ReadonlySet<HttpMethod>;
}

const ADMIN_PROXY_ALLOWLIST: readonly AllowlistRule[] = [
  { pattern: /^dashboard$/, methods: new Set(["GET"]) },
  { pattern: /^accounts$/, methods: new Set(["GET"]) },
  { pattern: /^packages$/, methods: new Set(["GET", "POST"]) },
  {
    pattern: /^packages\/[1-9]\d*$/,
    methods: new Set(["GET", "PUT", "PATCH", "DELETE"]),
  },
  { pattern: /^releases$/, methods: new Set(["GET", "POST"]) },
  {
    pattern: /^releases\/[1-9]\d*$/,
    methods: new Set(["GET", "PUT", "PATCH", "DELETE"]),
  },
  { pattern: /^recharges$/, methods: new Set(["GET"]) },
  { pattern: /^recharges\/[1-9]\d*\/approve$/, methods: new Set(["POST"]) },
  { pattern: /^recharges\/[1-9]\d*\/reject$/, methods: new Set(["POST"]) },
  { pattern: /^sms-logs$/, methods: new Set(["GET"]) },
  { pattern: /^ops\/sms-bridge$/, methods: new Set(["GET"]) },
  { pattern: /^ops\/panel-sync$/, methods: new Set(["GET"]) },
];

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, private",
} as const;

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
    if (lower.includes("%2f") || lower.includes("%5c") || lower.includes("%2e")) {
      return null;
    }
    cleaned.push(segment);
  }

  return cleaned.join("/");
}

function matchAllowlist(
  normalizedPath: string,
  method: string,
): { allowed: true } | { allowed: false; status: 404 | 405; message: string } {
  const rule = ADMIN_PROXY_ALLOWLIST.find((entry) =>
    entry.pattern.test(normalizedPath),
  );
  if (!rule) {
    return { allowed: false, status: 404, message: "Not Found" };
  }
  if (!rule.methods.has(method as HttpMethod)) {
    return { allowed: false, status: 405, message: "Method Not Allowed" };
  }
  return { allowed: true };
}

function buildClearedAdminCookieHeader(request: Request, response: NextResponse) {
  const cookieOpts = buildSessionCookieOptions(
    "admin",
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
      if (key === "token" || key === "plainTextToken") continue;
      out[key] = stripSensitiveFields(item);
    }
    return out;
  }
  return value;
}

export async function handleAdminProxy(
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

  if (origin !== "admin") {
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
  if (!normalizedPath) {
    return NextResponse.json(
      { message: "Not Found" },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const method = request.method.toUpperCase();
  const match = matchAllowlist(normalizedPath, method);
  if (!match.allowed) {
    return NextResponse.json(
      { message: match.message },
      { status: match.status, headers: NO_STORE_HEADERS },
    );
  }

  const cookieName = getCookieNameForRole("admin");
  const rawCookie = parseCookieValue(request.headers.get("cookie"), cookieName);
  const session = await decryptSession(
    rawCookie,
    "admin",
    options.secretOverride,
  );

  if (!session || session.user.is_admin !== true) {
    return NextResponse.json(
      { message: "Unauthenticated." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  const forwardParams = new URLSearchParams(url.searchParams);
  forwardParams.delete("host");
  const queryString = forwardParams.toString();
  const upstreamUrl = `${getApiBaseUrl()}/api/admin/${normalizedPath}${queryString ? `?${queryString}` : ""}`;

  const upstreamHeaders = new Headers({
    Accept: "application/json",
    Authorization: `Bearer ${session.token}`,
  });

  let forwardBody: string | undefined;
  if (method !== "GET" && method !== "HEAD") {
    const rawBody = await request.text();
    if (rawBody.trim().length > 0) {
      try {
        JSON.parse(rawBody);
      } catch {
        return NextResponse.json(
          { message: "Malformed JSON request body." },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }
      forwardBody = rawBody;
      upstreamHeaders.set("Content-Type", "application/json");
    }
  }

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
      { message: "تعذر الاتصال بخادم واجهة الإدارة." },
      { status: 502, headers: NO_STORE_HEADERS },
    );
  }

  if (upstreamRes.status === 401) {
    const unauthorized = NextResponse.json(
      { message: "انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
    buildClearedAdminCookieHeader(request, unauthorized);
    return unauthorized;
  }

  if (upstreamRes.status === 204) {
    return new NextResponse(null, {
      status: 204,
      headers: NO_STORE_HEADERS,
    });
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
