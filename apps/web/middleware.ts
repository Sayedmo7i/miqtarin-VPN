import { NextRequest, NextResponse } from "next/server";
import {
  resolveHostOrigin,
  resolveHostRouteAction,
  type HostOrigin,
} from "@/lib/host-routing";
import {
  buildContentSecurityPolicy,
  generateCspNonce,
  shouldNoIndexPath,
} from "@/lib/security-headers";

function applySecurityHeaders(
  response: NextResponse,
  csp: string,
  origin: HostOrigin,
  pathname: string,
): NextResponse {
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );

  if (shouldNoIndexPath(origin, pathname)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { origin } = resolveHostOrigin({
    hostHeader: request.headers.get("host"),
    forwardedHostHeader: request.headers.get("x-forwarded-host"),
    queryHostOverride: request.nextUrl.searchParams.get("host"),
    headerHostOverride: request.headers.get("x-mq-host"),
  });

  const isDev = process.env.NODE_ENV !== "production";
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const isHttps =
    request.nextUrl.protocol === "https:" || forwardedProto === "https";

  const nonce = generateCspNonce();
  const csp = buildContentSecurityPolicy({
    nonce,
    isDev,
    upgradeInsecure: !isDev && isHttps,
  });

  const action = resolveHostRouteAction(origin, pathname);

  if (action.type === "block") {
    if (pathname.startsWith("/api/")) {
      return applySecurityHeaders(
        NextResponse.json({ message: "Not Found" }, { status: 404 }),
        csp,
        origin,
        pathname,
      );
    }
    return applySecurityHeaders(
      new NextResponse("Not Found", { status: 404 }),
      csp,
      origin,
      pathname,
    );
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-mq-origin", origin);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("content-security-policy", csp);

  if (action.type === "rewrite") {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = action.pathname;
    return applySecurityHeaders(
      NextResponse.rewrite(rewriteUrl, {
        request: { headers: requestHeaders },
      }),
      csp,
      origin,
      pathname,
    );
  }

  return applySecurityHeaders(
    NextResponse.next({
      request: { headers: requestHeaders },
    }),
    csp,
    origin,
    pathname,
  );
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|assets/|fonts/|favicon\\.ico|favicon\\.svg|favicon\\.png|theme-init\\.js).*)",
  ],
};
