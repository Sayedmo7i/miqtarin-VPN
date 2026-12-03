import { NextResponse } from "next/server";
import { ApiError, apiRequest } from "@/lib/api-client";
import {
  HostOrigin,
  normalizeHostname,
  resolveHostOrigin,
} from "@/lib/host-routing";
import {
  buildSessionCookieOptions,
  createSessionPayload,
  CUSTOMER_COOKIE_NAME,
  decryptSession,
  encryptSession,
  isRequestSecure,
  parseCookieValue,
  SessionPayload,
  SessionUser,
  validateMutatingOrigin,
} from "@/lib/session";

export interface CustomerAccountUser extends SessionUser {
  email?: string | null;
  phone?: string | null;
  phone_local?: string | null;
  phone_verified_at?: string | null;
}

export interface CustomerAuthBffOptions {
  fetchImpl?: typeof fetch;
  secretOverride?: string;
  allowedRedirectUrisOverride?: string[];
}

interface AuthApiResponse {
  user: CustomerAccountUser;
  token?: string;
}

interface GoogleRedirectResponse {
  url?: string;
}

interface PhoneOtpRequestResponse {
  status?: string;
  message?: string;
}

interface PhoneOtpVerifyResponse {
  status?: string;
  user?: CustomerAccountUser;
}

interface EmailUpdateResponse {
  user?: CustomerAccountUser;
}

function getRequestHostOrigin(request: Request): HostOrigin {
  const url = new URL(request.url);
  return resolveHostOrigin({
    hostHeader: request.headers.get("host") ?? url.host,
    forwardedHostHeader: request.headers.get("x-forwarded-host"),
    queryHostOverride: url.searchParams.get("host"),
    headerHostOverride: request.headers.get("x-mq-host"),
  }).origin;
}

function assertCustomerOrigin(request: Request): NextResponse | null {
  if (getRequestHostOrigin(request) !== "customer") {
    return NextResponse.json({ message: "Not Found" }, { status: 404 });
  }
  return null;
}

function assertMutatingOrigin(request: Request): NextResponse | null {
  const check = validateMutatingOrigin(request);
  if (!check.ok) {
    return NextResponse.json({ message: check.reason }, { status: 403 });
  }
  return null;
}

async function readJsonBody(
  request: Request,
): Promise<Record<string, unknown> | null> {
  try {
    const data = (await request.json()) as unknown;
    if (typeof data === "object" && data !== null && !Array.isArray(data)) {
      return data as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

function attachCustomerCookie(
  response: NextResponse,
  request: Request,
  sealed: string,
  maxAge?: number,
): void {
  const cookieOpts = buildSessionCookieOptions(
    "customer",
    isRequestSecure(request),
    maxAge,
  );
  response.cookies.set(cookieOpts.name, sealed, {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: cookieOpts.sameSite,
    path: cookieOpts.path,
    maxAge: cookieOpts.maxAge,
  });
}

function clearCustomerCookie(response: NextResponse, request: Request): void {
  attachCustomerCookie(response, request, "", 0);
}

async function getCustomerSession(
  request: Request,
  options: CustomerAuthBffOptions,
): Promise<{ session: SessionPayload | null; hadCookie: boolean }> {
  const rawCookie = parseCookieValue(
    request.headers.get("cookie"),
    CUSTOMER_COOKIE_NAME,
  );
  if (!rawCookie) {
    return { session: null, hadCookie: false };
  }
  const session = await decryptSession(
    rawCookie,
    "customer",
    options.secretOverride,
  );
  return { session, hadCookie: true };
}

function getConfiguredAllowedRedirectUris(
  options: CustomerAuthBffOptions,
): string[] | null {
  if (options.allowedRedirectUrisOverride) {
    return options.allowedRedirectUrisOverride
      .map((uri) => uri.trim())
      .filter(Boolean);
  }
  const envVal = process.env.GOOGLE_ALLOWED_REDIRECT_URIS;
  if (!envVal) return null;
  const list = envVal
    .split(",")
    .map((uri) => uri.trim())
    .filter(Boolean);
  return list.length > 0 ? list : null;
}

export function buildAllowedGoogleRedirectUri(
  request: Request,
  options: CustomerAuthBffOptions = {},
): { ok: true; redirectUri: string } | { ok: false; reason: string } {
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

  if (expectedProto !== "http:" && expectedProto !== "https:") {
    return { ok: false, reason: "Unsupported protocol for OAuth redirect." };
  }

  let parsed: URL;
  try {
    parsed = new URL(`${expectedProto}//${expectedHost}/auth/google/callback`);
  } catch {
    return { ok: false, reason: "Malformed origin host for OAuth redirect." };
  }

  const candidate = parsed.toString();
  const explicitAllowlist = getConfiguredAllowedRedirectUris(options);
  if (explicitAllowlist !== null) {
    if (!explicitAllowlist.includes(candidate)) {
      return {
        ok: false,
        reason: "عنوان إعادة التوجيه غير مدرج في القائمة المسموح بها.",
      };
    }
    return { ok: true, redirectUri: candidate };
  }

  const hostname = normalizeHostname(parsed.hostname);
  const configuredAppHost = normalizeHostname(
    process.env.NEXT_PUBLIC_APP_HOST ??
      process.env.APP_HOST ??
      "vpn.muqtaren.com",
  );

  if (process.env.NODE_ENV === "production") {
    if (parsed.protocol !== "https:" || hostname !== configuredAppHost) {
      return {
        ok: false,
        reason: "عنوان إعادة التوجيه غير مسموح به في بيئة الإنتاج.",
      };
    }
    return { ok: true, redirectUri: candidate };
  }

  const isDevLocal = hostname === "localhost" || hostname === "127.0.0.1";
  if (!isDevLocal && hostname !== configuredAppHost) {
    return {
      ok: false,
      reason: "عنوان إعادة التوجيه غير مسموح به.",
    };
  }

  return { ok: true, redirectUri: candidate };
}

function handleUpstreamError(
  error: unknown,
  request: Request,
  fallbackMessage: string,
): NextResponse {
  if (error instanceof ApiError) {
    const response = NextResponse.json(
      { message: error.message, errors: error.errors },
      { status: error.status },
    );
    if (error.status === 401) {
      clearCustomerCookie(response, request);
    }
    return response;
  }
  return NextResponse.json({ message: fallbackMessage }, { status: 502 });
}

export async function handleCustomerRegisterAndLogin(
  request: Request,
  options: CustomerAuthBffOptions = {},
): Promise<NextResponse> {
  const originBlock = assertCustomerOrigin(request);
  if (originBlock) return originBlock;

  const csrfBlock = assertMutatingOrigin(request);
  if (csrfBlock) return csrfBlock;

  const body = await readJsonBody(request);
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const passwordConfirmation =
    typeof body?.password_confirmation === "string"
      ? body.password_confirmation
      : password;

  if (!username || !password) {
    return NextResponse.json(
      {
        message: "اسم المستخدم وكلمة المرور مطلوبان.",
        errors: {
          ...(!username ? { username: ["اسم المستخدم مطلوب."] } : {}),
          ...(!password ? { password: ["كلمة المرور مطلوبة."] } : {}),
        },
      },
      { status: 422 },
    );
  }

  try {
    await apiRequest<AuthApiResponse>("/api/register", {
      method: "POST",
      body: {
        username,
        password,
        password_confirmation: passwordConfirmation,
      },
      fetchImpl: options.fetchImpl,
    });

    const loginResult = await apiRequest<AuthApiResponse>("/api/login", {
      method: "POST",
      body: { username, password },
      fetchImpl: options.fetchImpl,
    });

    if (!loginResult.token || !loginResult.user) {
      return NextResponse.json(
        { message: "تم إنشاء الحساب ولكن تعذر فتح الجلسة. جرّب تسجيل الدخول." },
        { status: 502 },
      );
    }

    const payload = createSessionPayload(
      "customer",
      loginResult.token,
      loginResult.user,
    );
    const sealed = await encryptSession(payload, options.secretOverride);
    const response = NextResponse.json(
      {
        authenticated: true,
        user: loginResult.user,
      },
      { status: 201 },
    );
    attachCustomerCookie(response, request, sealed);
    return response;
  } catch (error) {
    return handleUpstreamError(error, request, "تعذر إتمام التسجيل حالياً.");
  }
}

export async function handleGoogleRedirect(
  request: Request,
  options: CustomerAuthBffOptions = {},
): Promise<NextResponse> {
  const originBlock = assertCustomerOrigin(request);
  if (originBlock) return originBlock;

  const allowed = buildAllowedGoogleRedirectUri(request, options);
  if (!allowed.ok) {
    return NextResponse.json(
      {
        message: allowed.reason,
        errors: { redirect_uri: [allowed.reason] },
      },
      { status: 422 },
    );
  }

  try {
    const query = new URLSearchParams({ redirect_uri: allowed.redirectUri });
    const result = await apiRequest<GoogleRedirectResponse>(
      `/api/auth/google/redirect?${query.toString()}`,
      {
        method: "GET",
        fetchImpl: options.fetchImpl,
      },
    );

    if (
      typeof result.url !== "string" ||
      (!result.url.startsWith("https://") && !result.url.startsWith("http://"))
    ) {
      return NextResponse.json(
        { message: "تعذر بدء تسجيل الدخول عبر Google." },
        { status: 502 },
      );
    }

    return NextResponse.json({ url: result.url }, { status: 200 });
  } catch (error) {
    return handleUpstreamError(
      error,
      request,
      "تعذر الاتصال بخدمة المصادقة عبر Google.",
    );
  }
}

export async function handleGoogleCallback(
  request: Request,
  options: CustomerAuthBffOptions = {},
): Promise<NextResponse> {
  const originBlock = assertCustomerOrigin(request);
  if (originBlock) return originBlock;

  const csrfBlock = assertMutatingOrigin(request);
  if (csrfBlock) return csrfBlock;

  const body = await readJsonBody(request);
  const code = typeof body?.code === "string" ? body.code.trim() : "";
  const state = typeof body?.state === "string" ? body.state.trim() : "";
  const requestedRedirectUri =
    typeof body?.redirect_uri === "string" ? body.redirect_uri.trim() : "";

  if (!code) {
    return NextResponse.json(
      {
        message: "رمز التفويض من Google غير مكتمل.",
        errors: { code: ["رمز التفويض مطلوب."] },
      },
      { status: 422 },
    );
  }

  const allowed = buildAllowedGoogleRedirectUri(request, options);
  if (!allowed.ok) {
    return NextResponse.json(
      {
        message: allowed.reason,
        errors: { redirect_uri: [allowed.reason] },
      },
      { status: 422 },
    );
  }

  if (requestedRedirectUri && requestedRedirectUri !== allowed.redirectUri) {
    return NextResponse.json(
      {
        message: "عنوان إعادة التوجيه غير مطابق للنطاق المصرّح به.",
        errors: { redirect_uri: ["عنوان إعادة التوجيه غير مسموح به."] },
      },
      { status: 422 },
    );
  }

  const query = new URLSearchParams({ code });
  if (state) {
    query.set("state", state);
  }
  query.set("redirect_uri", allowed.redirectUri);

  try {
    const result = await apiRequest<AuthApiResponse>(
      `/api/auth/google/callback?${query.toString()}`,
      {
        method: "GET",
        fetchImpl: options.fetchImpl,
      },
    );

    if (!result.token || !result.user) {
      return NextResponse.json(
        { message: "استجابة غير صالحة من خادم المصادقة." },
        { status: 502 },
      );
    }

    const payload = createSessionPayload("customer", result.token, result.user);
    const sealed = await encryptSession(payload, options.secretOverride);
    const response = NextResponse.json(
      {
        authenticated: true,
        user: result.user,
      },
      { status: 200 },
    );
    attachCustomerCookie(response, request, sealed);
    return response;
  } catch (error) {
    return handleUpstreamError(
      error,
      request,
      "تعذر إتمام تسجيل الدخول عبر Google.",
    );
  }
}

export async function handlePhoneRequestOtp(
  request: Request,
  options: CustomerAuthBffOptions = {},
): Promise<NextResponse> {
  const originBlock = assertCustomerOrigin(request);
  if (originBlock) return originBlock;

  const csrfBlock = assertMutatingOrigin(request);
  if (csrfBlock) return csrfBlock;

  const { session, hadCookie } = await getCustomerSession(request, options);
  if (!session) {
    const res = NextResponse.json(
      { message: "يجب تسجيل الدخول أولاً قبل ربط رقم الواتساب." },
      { status: 401 },
    );
    if (hadCookie) {
      clearCustomerCookie(res, request);
    }
    return res;
  }

  const body = await readJsonBody(request);
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";

  if (!phone) {
    return NextResponse.json(
      {
        message: "رقم الواتساب مطلوب.",
        errors: { phone: ["أدخل رقم موبايل مصري صحيح."] },
      },
      { status: 422 },
    );
  }

  try {
    const result = await apiRequest<PhoneOtpRequestResponse>(
      "/api/me/phone/request-otp",
      {
        method: "POST",
        token: session.token,
        body: { phone },
        fetchImpl: options.fetchImpl,
      },
    );

    return NextResponse.json(
      {
        status: result.status ?? "sent",
        message: result.message ?? "تم إرسال رمز التحقق عبر واتساب.",
      },
      { status: 200 },
    );
  } catch (error) {
    return handleUpstreamError(
      error,
      request,
      "تعذر إرسال رمز التحقق عبر واتساب حالياً.",
    );
  }
}

export async function handlePhoneVerifyOtp(
  request: Request,
  options: CustomerAuthBffOptions = {},
): Promise<NextResponse> {
  const originBlock = assertCustomerOrigin(request);
  if (originBlock) return originBlock;

  const csrfBlock = assertMutatingOrigin(request);
  if (csrfBlock) return csrfBlock;

  const { session, hadCookie } = await getCustomerSession(request, options);
  if (!session) {
    const res = NextResponse.json(
      { message: "يجب تسجيل الدخول أولاً لتأكيد رمز التحقق." },
      { status: 401 },
    );
    if (hadCookie) {
      clearCustomerCookie(res, request);
    }
    return res;
  }

  const body = await readJsonBody(request);
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const code = typeof body?.code === "string" ? body.code.trim() : "";

  if (!phone || !/^\d{6}$/.test(code)) {
    return NextResponse.json(
      {
        message: "تحقق من رقم الواتساب ورمز التحقق المكوّن من 6 أرقام.",
        errors: {
          ...(!phone ? { phone: ["رقم الواتساب مطلوب."] } : {}),
          ...(!/^\d{6}$/.test(code)
            ? { code: ["أدخل رمز تحقق صحيح مكون من 6 أرقام."] }
            : {}),
        },
      },
      { status: 422 },
    );
  }

  try {
    const result = await apiRequest<PhoneOtpVerifyResponse>(
      "/api/me/phone/verify-otp",
      {
        method: "POST",
        token: session.token,
        body: { phone, code },
        fetchImpl: options.fetchImpl,
      },
    );

    const updatedUser: CustomerAccountUser = {
      ...session.user,
      ...(result.user ?? {}),
    };
    const updatedPayload: SessionPayload = {
      ...session,
      user: updatedUser,
    };
    const remainingMaxAge = Math.max(
      1,
      Math.floor((session.expiresAt - Date.now()) / 1000),
    );
    const sealed = await encryptSession(updatedPayload, options.secretOverride);

    const response = NextResponse.json(
      {
        status: result.status ?? "verified",
        authenticated: true,
        user: updatedUser,
      },
      { status: 200 },
    );
    attachCustomerCookie(response, request, sealed, remainingMaxAge);
    return response;
  } catch (error) {
    return handleUpstreamError(
      error,
      request,
      "تعذر التحقق من الرمز حالياً.",
    );
  }
}

export async function handleEmailUpdate(
  request: Request,
  options: CustomerAuthBffOptions = {},
): Promise<NextResponse> {
  const originBlock = assertCustomerOrigin(request);
  if (originBlock) return originBlock;

  const csrfBlock = assertMutatingOrigin(request);
  if (csrfBlock) return csrfBlock;

  const { session, hadCookie } = await getCustomerSession(request, options);
  if (!session) {
    const res = NextResponse.json(
      { message: "يجب تسجيل الدخول أولاً لربط البريد الإلكتروني." },
      { status: 401 },
    );
    if (hadCookie) {
      clearCustomerCookie(res, request);
    }
    return res;
  }

  const body = await readJsonBody(request);
  const email = typeof body?.email === "string" ? body.email.trim() : "";

  if (!email) {
    return NextResponse.json(
      {
        message: "البريد الإلكتروني مطلوب.",
        errors: { email: ["أدخل بريداً إلكترونياً صحيحاً."] },
      },
      { status: 422 },
    );
  }

  const method = request.method.toUpperCase() === "PUT" ? "PUT" : "PATCH";

  try {
    const result = await apiRequest<EmailUpdateResponse>("/api/me/email", {
      method,
      token: session.token,
      body: { email },
      fetchImpl: options.fetchImpl,
    });

    const updatedUser: CustomerAccountUser = {
      ...session.user,
      ...(result.user ?? { email }),
    };
    const updatedPayload: SessionPayload = {
      ...session,
      user: updatedUser,
    };
    const remainingMaxAge = Math.max(
      1,
      Math.floor((session.expiresAt - Date.now()) / 1000),
    );
    const sealed = await encryptSession(updatedPayload, options.secretOverride);

    const response = NextResponse.json(
      {
        authenticated: true,
        user: updatedUser,
      },
      { status: 200 },
    );
    attachCustomerCookie(response, request, sealed, remainingMaxAge);
    return response;
  } catch (error) {
    return handleUpstreamError(
      error,
      request,
      "تعذر حفظ البريد الإلكتروني حالياً.",
    );
  }
}
