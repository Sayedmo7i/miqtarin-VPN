import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { resolveHostOrigin } from "@/lib/host-routing";
import { buildRobotsConfig } from "@/lib/security-headers";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const headerStore = await headers();
  const originHeader = headerStore.get("x-mq-origin");
  const origin =
    originHeader === "admin" || originHeader === "customer"
      ? originHeader
      : resolveHostOrigin({
          hostHeader: headerStore.get("host"),
          forwardedHostHeader: headerStore.get("x-forwarded-host"),
          headerHostOverride: headerStore.get("x-mq-host"),
        }).origin;

  return buildRobotsConfig(origin);
}
