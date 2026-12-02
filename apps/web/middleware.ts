import { NextRequest, NextResponse } from "next/server";
import {
  resolveHostOrigin,
  resolveHostRouteAction,
} from "@/lib/host-routing";

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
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

  const action = resolveHostRouteAction(origin, pathname);

  if (action.type === "block") {
    if (pathname.startsWith("/api/")) {
      return applySecurityHeaders(
        NextResponse.json({ message: "Not Found" }, { status: 404 }),
      );
    }
    return applySecurityHeaders(
      new NextResponse("Not Found", { status: 404 }),
    );
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-mq-origin", origin);

  if (action.type === "rewrite") {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = action.pathname;
    return applySecurityHeaders(
      NextResponse.rewrite(rewriteUrl, {
        request: { headers: requestHeaders },
      }),
    );
  }

  return applySecurityHeaders(
    NextResponse.next({
      request: { headers: requestHeaders },
    }),
  );
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|assets/|fonts/|favicon\\.ico|favicon\\.svg|favicon\\.png|theme-init\\.js).*)",
  ],
};
