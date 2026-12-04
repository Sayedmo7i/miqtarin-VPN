import {
  formatFileSize,
  isSafeHttpsUrl,
  type AppReleasePlatform,
  type CatalogFetchResult,
  type PublicPackage,
  type PublicReleasesPayload,
} from "@/lib/public-catalog";

export type PackageTeaserStatus = "live" | "empty" | "offline";
export type DownloadFeedStatus = "live" | "offline";

export interface PackageTeaser {
  id: number;
  name: string;
  description: string | null;
  priceEgp: number;
  priceLabel: string;
  quotaGb: number;
  quotaLabel: string;
  durationDays: number;
  durationLabel: string;
  connections: number | null;
  connectionsLabel: string | null;
}

export interface DownloadQuickLink {
  platform: AppReleasePlatform;
  title: string;
  href: string;
  external: boolean;
  action: string;
  note: string;
  sizeLabel: string | null;
}

export interface LandingCatalogView {
  packages: {
    status: PackageTeaserStatus;
    teasers: PackageTeaser[];
  };
  downloads: {
    status: DownloadFeedStatus;
    links: DownloadQuickLink[];
  };
}

const PLATFORM_ORDER: AppReleasePlatform[] = ["android", "windows", "ios_guide"];

const PLATFORM_TITLE: Record<AppReleasePlatform, string> = {
  android: "أندرويد",
  windows: "ويندوز",
  ios_guide: "آيفون",
};

export function formatLandingInt(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

export function formatLandingEgp(amount: number): string {
  return `${formatLandingInt(amount)} ج.م`;
}

function usablePackage(pkg: PublicPackage): boolean {
  return (
    Number.isInteger(pkg.id) &&
    typeof pkg.name === "string" &&
    pkg.name.trim().length > 0 &&
    Number.isFinite(pkg.price_egp) &&
    pkg.price_egp >= 0 &&
    Number.isFinite(pkg.traffic_quota_gb) &&
    pkg.traffic_quota_gb >= 0 &&
    Number.isFinite(pkg.duration_days) &&
    pkg.duration_days > 0
  );
}

function toTeaser(pkg: PublicPackage): PackageTeaser {
  const connections = Number.isFinite(pkg.concurrent_connection_limit)
    ? pkg.concurrent_connection_limit
    : null;
  const description = pkg.description?.trim() ? pkg.description.trim() : null;
  return {
    id: pkg.id,
    name: pkg.name.trim(),
    description,
    priceEgp: pkg.price_egp,
    priceLabel: formatLandingEgp(pkg.price_egp),
    quotaGb: pkg.traffic_quota_gb,
    quotaLabel: `${formatLandingInt(pkg.traffic_quota_gb)} GB`,
    durationDays: pkg.duration_days,
    durationLabel: `${formatLandingInt(pkg.duration_days)} يوماً`,
    connections,
    connectionsLabel:
      connections === null ? null : `${formatLandingInt(connections)} اتصال متزامن`,
  };
}

function unavailableNote(platform: AppReleasePlatform, offline: boolean): string {
  if (offline) {
    return "تعذّر جلب الإصدار. افتح صفحة التحميل.";
  }
  if (platform === "ios_guide") {
    return "ملف الكونفج غير منشور بعد.";
  }
  return "غير منشور بعد.";
}

function toDownloadLink(
  platform: AppReleasePlatform,
  payload: PublicReleasesPayload,
  offline: boolean,
): DownloadQuickLink {
  const title = PLATFORM_TITLE[platform];
  const release = payload.latest[platform];
  if (offline || !release) {
    return {
      platform,
      title,
      href: "/download",
      external: false,
      action: "صفحة التحميل",
      note: unavailableNote(platform, offline),
      sizeLabel: null,
    };
  }

  const href = isSafeHttpsUrl(release.download_url) ? release.download_url : "/download";
  const external = href.startsWith("https://");
  const version = release.version?.trim() ? release.version.trim() : null;
  const sizeLabel =
    release.file_size_bytes && release.file_size_bytes > 0
      ? formatFileSize(release.file_size_bytes)
      : null;

  return {
    platform,
    title,
    href,
    external,
    action: external ? `حمّل ${title}` : "صفحة التحميل",
    note: version ? `الإصدار ${version}` : unavailableNote(platform, false),
    sizeLabel,
  };
}

export function buildLandingCatalog(
  packages: CatalogFetchResult<PublicPackage[]>,
  releases: CatalogFetchResult<PublicReleasesPayload>,
): LandingCatalogView {
  const teasers = packages.live
    ? packages.data.filter(usablePackage).slice(0, 3).map(toTeaser)
    : [];

  const packageStatus: PackageTeaserStatus = !packages.live
    ? "offline"
    : teasers.length === 0
      ? "empty"
      : "live";

  return {
    packages: {
      status: packageStatus,
      teasers,
    },
    downloads: {
      status: releases.live ? "live" : "offline",
      links: PLATFORM_ORDER.map((platform) =>
        toDownloadLink(platform, releases.data, !releases.live),
      ),
    },
  };
}
