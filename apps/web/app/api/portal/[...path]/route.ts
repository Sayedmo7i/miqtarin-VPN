import { handlePortalBff } from "@/lib/portal-bff";

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

async function dispatch(request: Request, context: RouteContext) {
  const { path } = await context.params;
  return handlePortalBff(request, path);
}

export const GET = dispatch;
export const POST = dispatch;
export const PUT = dispatch;
export const PATCH = dispatch;
export const DELETE = dispatch;
