import {
  formatFileSize,
  isSafeHttpsUrl,
  type AppReleasePlatform,
  type PublicAppRelease,
  type PublicReleasesPayload,
} from "@/lib/public-catalog";

export type DownloadTabId = "android" | "windows" | "ios";

export interface HistoryRow {
  id: number;
  version: string;
  publishedLabel: string | null;
}

export interface DownloadReleaseView {
  id: number;
  platform: AppReleasePlatform;
  version: string;
  fileSizeLabel: string;
  notes: string | null;
  downloadUrl: string | null;
  mirrorUrl: string | null;
  downloadBlocked: boolean;
  mirrorBlocked: boolean;
  sha256: string | null;
  certutil: string | null;
  sha256sum: string | null;
  publishedLabel: string | null;
}

export interface DownloadModel {
  live: boolean;
  initialTab: DownloadTabId;
  showAndroidQr: boolean;
  apkUrl: string | null;
  releases: Record<DownloadTabId, DownloadReleaseView | null>;
  history: Record<DownloadTabId, HistoryRow[]>;
}

export const EMPTY_RELEASES: PublicReleasesPayload = {
  latest: { android: null, windows: null, ios_guide: null },
  history: [],
};

export const IOS_APP_STORE = [
  {
    id: "v2raytun",
    name: "v2raytun",
    href: "https://apps.apple.com/app/v2raytun/id6476628951",
  },
  {
    id: "streisand",
    name: "Streisand",
    href: "https://apps.apple.com/app/streisand/id6450534064",
  },
] as const;

export const PORTAL_EXPORT_HREF = "/portal";

const SHA256_HEX = /^[a-f0-9]{64}$/i;
const TAB_PLATFORM: Record<DownloadTabId, AppReleasePlatform> = {
  android: "android",
  windows: "windows",
  ios: "ios_guide",
};

export function detectDownloadTab(userAgent: string): DownloadTabId {
  const ua = userAgent.toLowerCase();
  if (ua.includes("iphone") || ua.includes("ipad") || ua.includes("ipod")) {
    return "ios";
  }
  if (ua.includes("android")) return "android";
  if (ua.includes("windows")) return "windows";
  return "android";
}

export function isHandheldUserAgent(userAgent: string): boolean {
  return /android|iphone|ipad|ipod|mobile/i.test(userAgent);
}

export function releaseFileName(platform: AppReleasePlatform, version: string): string {
  const safeVersion = version.replace(/[^A-Za-z0-9._-]/g, "") || "release";
  const extension = platform === "windows" ? "exe" : platform === "android" ? "apk" : "txt";
  return `muqtaren-${safeVersion}.${extension}`;
}

export function verificationCommands(fileName: string): { certutil: string; sha256sum: string } {
  const quoted = `"${fileName}"`;
  return {
    certutil: `certutil -hashfile ${quoted} SHA256`,
    sha256sum: `sha256sum ${quoted}`,
  };
}

function hasRawUrl(value: string | null | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

export function formatPublished(raw: string | null): string | null {
  if (!raw) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date);
}

export function presentRelease(release: PublicAppRelease | null): DownloadReleaseView | null {
  if (!release) return null;
  const downloadUrl = isSafeHttpsUrl(release.download_url) ? release.download_url : null;
  const mirrorUrl = isSafeHttpsUrl(release.mirror_url) ? release.mirror_url : null;
  const sha256 =
    typeof release.sha256 === "string" && SHA256_HEX.test(release.sha256)
      ? release.sha256.toLowerCase()
      : null;
  const commands = sha256 ? verificationCommands(releaseFileName(release.platform, release.version)) : null;
  return {
    id: release.id,
    platform: release.platform,
    version: release.version,
    fileSizeLabel: formatFileSize(release.file_size_bytes),
    notes: release.release_notes,
    downloadUrl,
    mirrorUrl,
    downloadBlocked: hasRawUrl(release.download_url) && downloadUrl === null,
    mirrorBlocked: hasRawUrl(release.mirror_url) && mirrorUrl === null,
    sha256,
    certutil: commands?.certutil ?? null,
    sha256sum: commands?.sha256sum ?? null,
    publishedLabel: formatPublished(release.published_at),
  };
}

function historyFor(
  payload: PublicReleasesPayload,
  tab: DownloadTabId,
  latestId: number | null,
): HistoryRow[] {
  const platform = TAB_PLATFORM[tab];
  return payload.history
    .filter((item) => item.platform === platform && item.id !== latestId)
    .slice(0, 4)
    .map((item) => ({
      id: item.id,
      version: item.version,
      publishedLabel: formatPublished(item.published_at),
    }));
}

export function buildDownloadModel(input: {
  payload: PublicReleasesPayload;
  live: boolean;
  userAgent: string;
}): DownloadModel {
  const android = presentRelease(input.payload.latest.android);
  const windows = presentRelease(input.payload.latest.windows);
  const ios = presentRelease(input.payload.latest.ios_guide);
  const apkUrl = android?.downloadUrl ?? android?.mirrorUrl ?? null;
  return {
    live: input.live,
    initialTab: detectDownloadTab(input.userAgent),
    showAndroidQr: Boolean(apkUrl) && !isHandheldUserAgent(input.userAgent),
    apkUrl,
    releases: { android, windows, ios },
    history: {
      android: historyFor(input.payload, "android", android?.id ?? null),
      windows: historyFor(input.payload, "windows", windows?.id ?? null),
      ios: historyFor(input.payload, "ios", ios?.id ?? null),
    },
  };
}
