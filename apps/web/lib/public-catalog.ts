import { apiRequest } from "@/lib/api-client";

export interface PublicPackage {
  id: number;
  name: string;
  description: string | null;
  traffic_quota_gb: number;
  duration_days: number;
  concurrent_connection_limit: number;
  price_egp: number;
}

export type AppReleasePlatform = "android" | "windows" | "ios_guide";

export interface PublicAppRelease {
  id: number;
  platform: AppReleasePlatform;
  version: string;
  download_url: string;
  mirror_url: string | null;
  sha256: string | null;
  file_size_bytes: number | null;
  release_notes: string | null;
  published_at: string | null;
}

export interface PublicReleasesPayload {
  latest: Record<AppReleasePlatform, PublicAppRelease | null>;
  history: PublicAppRelease[];
}

export interface CatalogFetchResult<T> {
  data: T;
  live: boolean;
}

export function isSafeHttpsUrl(rawUrl: string | null | undefined): rawUrl is string {
  if (!rawUrl || typeof rawUrl !== "string") {
    return false;
  }
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes <= 0) {
    return "غير محدد";
  }
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const formatted = value >= 100 || unitIndex === 0 ? Math.round(value).toString() : value.toFixed(1);
  return `${formatted} ${units[unitIndex]}`;
}

export async function fetchPublicPackages(): Promise<CatalogFetchResult<PublicPackage[]>> {
  try {
    const response = await apiRequest<PublicPackage[] | { data?: PublicPackage[] }>(
      "/api/public/packages",
      { cache: "no-store" },
    );
    const list = Array.isArray(response)
      ? response
      : Array.isArray(response?.data)
        ? response.data
        : [];
    return { data: list, live: true };
  } catch {
    return { data: [], live: false };
  }
}

export async function fetchPublicReleases(): Promise<CatalogFetchResult<PublicReleasesPayload>> {
  const emptyPayload: PublicReleasesPayload = {
    latest: {
      android: null,
      windows: null,
      ios_guide: null,
    },
    history: [],
  };

  try {
    const response = await apiRequest<Partial<PublicReleasesPayload>>(
      "/api/public/releases",
      { cache: "no-store" },
    );
    return {
      data: {
        latest: {
          android: response.latest?.android ?? null,
          windows: response.latest?.windows ?? null,
          ios_guide: response.latest?.ios_guide ?? null,
        },
        history: Array.isArray(response.history) ? response.history : [],
      },
      live: true,
    };
  } catch {
    return { data: emptyPayload, live: false };
  }
}
