import { NextResponse } from "next/server";
import { ApiError, apiRequest } from "@/lib/api-client";
import { HostOrigin, resolveHostOrigin } from "@/lib/host-routing";
import {
  buildSessionCookieOptions,
  createSessionPayload,
  decryptSession,
  encryptSession,
  getCookieNameForRole,
  isRequestSecure,
  parseCookieValue,
  SessionRole,
  SessionUser,
  validateMutatingOrigin,
} from "@/lib/session";

export interface BffHandlerOptions {
  fetchImpl?: typeof fetch;
  secretOverride?: string;
}

interface AuthApiResponse {
  user: SessionUser;
  token?: string;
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

function assertRoleOrigin(request: Request, role: SessionRole): NextResponse | null {
  const origin = getRequestHostOrigin(request);
  if (role === "admin" && origin !== "admin") {
    return NextResponse.json({ message: "Not Found" }, { status: 404 });
  }
  if (role === "customer" && origin !== "customer") {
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

export async function handleSessionStatus(
  request: Request,
  role: SessionRole,
  options: BffHandlerOptions = {},
): Promise<NextResponse> {
  const originBlock = assertRoleOrigin(request, role);
  if (originBlock) return originBlock;

  const cookieName = getCookieNameForRole(role);
  const rawCookie = parseCookieValue(request.headers.get("cookie"), cookieName);
  const session = await decryptSession(
    rawCookie,
    role,
    options.secretOverride,
  );

  if (!session) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 200 },
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: session.user,
    },
    { status: 200 },
  );
}

export async function handleSessionLogin(
  request: Request,
  role: SessionRole,
  options: BffHandlerOptions = {},
): Promise<NextResponse> {
  const originBlock = assertRoleOrigin(request, role);
  if (originBlock) return originBlock;

  const csrfBlock = assertMutatingOrigin(request);
  if (csrfBlock) return csrfBlock;

  const body = await readJsonBody(request);
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!username || !password) {
    return NextResponse.json(
      { message: "اسم المستخدم وكلمة المرور مطلوبان." },
      { status: 422 },
    );
  }

  const endpoint = role === "admin" ? "/api/admin/auth/login" : "/api/login";

  try {
    const result = await apiRequest<AuthApiResponse>(endpoint, {
      method: "POST",
      body: { username, password },
      fetchImpl: options.fetchImpl,
    });

    if (!result.token || !result.user) {
      return NextResponse.json(
        { message: "استجابة غير صالحة من الخادم." },
        { status: 502 },
      );
    }

    if (role === "admin" && result.user.is_admin !== true) {
      return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }

    const payload = createSessionPayload(role, result.token, result.user);
    const sealed = await encryptSession(payload, options.secretOverride);
    const cookieOpts = buildSessionCookieOptions(role, isRequestSecure(request));

    const response = NextResponse.json(
      {
        authenticated: true,
        user: result.user,
      },
      { status: 200 },
    );

    response.cookies.set(cookieOpts.name, sealed, {
      httpOnly: cookieOpts.httpOnly,
      secure: cookieOpts.secure,
      sameSite: cookieOpts.sameSite,
      path: cookieOpts.path,
      maxAge: cookieOpts.maxAge,
    });

    return response;
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: error.message, errors: error.errors },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { message: "تعذر الاتصال بخادم المصادقة." },
      { status: 502 },
    );
  }
}

export async function handleCustomerRegister(
  request: Request,
  options: BffHandlerOptions = {},
): Promise<NextResponse> {
  const originBlock = assertRoleOrigin(request, "customer");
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
      { message: "اسم المستخدم وكلمة المرور مطلوبان." },
      { status: 422 },
    );
  }

  try {
    const result = await apiRequest<AuthApiResponse>("/api/register", {
      method: "POST",
      body: {
        username,
        password,
        password_confirmation: passwordConfirmation,
      },
      fetchImpl: options.fetchImpl,
    });

    return NextResponse.json(
      {
        user: result.user,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: error.message, errors: error.errors },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { message: "تعذر إتمام التسجيل حالياً." },
      { status: 502 },
    );
  }
}

export async function handleSessionLogout(
  request: Request,
  role: SessionRole,
  options: BffHandlerOptions = {},
): Promise<NextResponse> {
  const originBlock = assertRoleOrigin(request, role);
  if (originBlock) return originBlock;

  const csrfBlock = assertMutatingOrigin(request);
  if (csrfBlock) return csrfBlock;

  const cookieName = getCookieNameForRole(role);
  const rawCookie = parseCookieValue(request.headers.get("cookie"), cookieName);
  const session = await decryptSession(
    rawCookie,
    role,
    options.secretOverride,
  );

  if (session?.token) {
    const endpoint =
      role === "admin" ? "/api/admin/auth/logout" : "/api/logout";
    try {
      await apiRequest(endpoint, {
        method: "POST",
        token: session.token,
        fetchImpl: options.fetchImpl,
      });
    } catch {
      // Clear local BFF cookie regardless of upstream logout status
    }
  }

  const cookieOpts = buildSessionCookieOptions(
    role,
    isRequestSecure(request),
    0,
  );

  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set(cookieOpts.name, "", {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: cookieOpts.sameSite,
    path: cookieOpts.path,
    maxAge: 0,
  });

  return response;
}
