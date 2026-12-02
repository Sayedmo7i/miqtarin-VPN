import type { MetadataRoute } from "next";
import { buildSitemapEntries } from "@/lib/security-headers";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries();
}
