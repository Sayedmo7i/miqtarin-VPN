import type { PublicPackage } from "@/lib/public-catalog";

export const USAGE_TIERS = [
  { id: "all", label: "الكل" },
  { id: "small", label: "باقات صغيرة" },
  { id: "family", label: "باقات عائلية/أجهزة متعددة" },
] as const;

export const DEVICE_BANDS = [
  { id: "any", label: "كل الأجهزة" },
  { id: "one-two", label: "1-2 أجهزة" },
  { id: "three-five", label: "3-5 أجهزة" },
  { id: "six-plus", label: "+5 أجهزة" },
] as const;

export const GB_STEPS = [50, 100, 150, 300, 500] as const;

export const DEVICE_MIN = 1;
export const DEVICE_MAX = 8;
export const DEVICE_SCALE = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export type UsageTier = (typeof USAGE_TIERS)[number]["id"];
export type DeviceBand = (typeof DEVICE_BANDS)[number]["id"];

export interface FinderState {
  devices: number;
  monthlyGb: number;
  usageTier: UsageTier;
  deviceBand: DeviceBand;
  focusedId: number | null;
}

export type FinderAction =
  | { type: "set-devices"; devices: number }
  | { type: "step-devices"; direction: -1 | 1 }
  | { type: "set-gb"; monthlyGb: number }
  | { type: "step-gb"; direction: -1 | 1 }
  | { type: "set-usage"; usageTier: UsageTier }
  | { type: "set-band"; deviceBand: DeviceBand }
  | { type: "focus"; id: number }
  | { type: "reset" };

export const INITIAL_FINDER: FinderState = {
  devices: DEVICE_MIN,
  monthlyGb: GB_STEPS[0],
  usageTier: "all",
  deviceBand: "any",
  focusedId: null,
};

function asNonNegative(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return null;
  }
  return value;
}

function parsePublicPackage(value: unknown): PublicPackage | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = asNonNegative(row.id);
  const traffic = asNonNegative(row.traffic_quota_gb);
  const duration = asNonNegative(row.duration_days);
  const connections = asNonNegative(row.concurrent_connection_limit);
  const price = asNonNegative(row.price_egp);
  if (
    id === null ||
    traffic === null ||
    duration === null ||
    connections === null ||
    price === null ||
    typeof row.name !== "string" ||
    row.name.trim().length === 0
  ) {
    return null;
  }
  if (row.description !== null && typeof row.description !== "string") {
    return null;
  }
  return {
    id,
    name: row.name.trim(),
    description: row.description ?? null,
    traffic_quota_gb: traffic,
    duration_days: duration,
    concurrent_connection_limit: connections,
    price_egp: price,
  };
}

export function parsePublicPackageList(input: unknown): PublicPackage[] {
  const rows = Array.isArray(input) ? input : [];
  const packages: PublicPackage[] = [];
  for (const row of rows) {
    const parsed = parsePublicPackage(row);
    if (parsed) packages.push(parsed);
  }
  return packages;
}

export function formatInteger(value: number): string {
  return new Intl.NumberFormat("ar-EG-u-nu-latn", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function purchasePath(packageId: number): string {
  return `/portal?buy=${packageId}`;
}

export function purchaseHref(packageId: number, signedIn: boolean): string {
  const path = purchasePath(packageId);
  if (signedIn) return path;
  return `/login?next=${encodeURIComponent(path)}`;
}

export function isSmallPackage(pkg: PublicPackage): boolean {
  return pkg.traffic_quota_gb <= 150 && pkg.concurrent_connection_limit <= 2;
}

export function matchesUsageTier(pkg: PublicPackage, tier: UsageTier): boolean {
  if (tier === "all") return true;
  if (tier === "small") return isSmallPackage(pkg);
  return !isSmallPackage(pkg);
}

export function matchesDeviceBand(pkg: PublicPackage, band: DeviceBand): boolean {
  const limit = pkg.concurrent_connection_limit;
  if (band === "any") return true;
  if (band === "one-two") return limit >= 1 && limit <= 2;
  if (band === "three-five") return limit >= 3 && limit <= 5;
  return limit >= 6;
}

export function packageIsVisible(pkg: PublicPackage, state: FinderState): boolean {
  return matchesUsageTier(pkg, state.usageTier) && matchesDeviceBand(pkg, state.deviceBand);
}

export function packageMatchesFinder(pkg: PublicPackage, state: FinderState): boolean {
  return (
    packageIsVisible(pkg, state) &&
    pkg.concurrent_connection_limit >= state.devices &&
    pkg.traffic_quota_gb >= state.monthlyGb
  );
}

export function visiblePackages(
  packages: readonly PublicPackage[],
  state: FinderState,
): PublicPackage[] {
  return packages.filter((pkg) => packageIsVisible(pkg, state));
}

export function recommendedPackage(
  packages: readonly PublicPackage[],
  state: FinderState,
): PublicPackage | null {
  const matches = packages.filter((pkg) => packageMatchesFinder(pkg, state));
  if (matches.length === 0) return null;
  return matches.reduce((best, pkg) => {
    if (pkg.price_egp < best.price_egp) return pkg;
    if (pkg.price_egp === best.price_egp && pkg.id < best.id) return pkg;
    return best;
  });
}

export function featuredPackage(
  packages: readonly PublicPackage[],
  state: FinderState,
): PublicPackage | null {
  const visible = visiblePackages(packages, state);
  if (state.focusedId !== null) {
    const focused = visible.find((pkg) => pkg.id === state.focusedId);
    if (focused) return focused;
  }
  return recommendedPackage(visible, state);
}

export function clampDevices(value: number): number {
  if (!Number.isFinite(value)) return DEVICE_MIN;
  return Math.min(DEVICE_MAX, Math.max(DEVICE_MIN, Math.round(value)));
}

export function moveOnScale(
  scale: readonly number[],
  current: number,
  direction: -1 | 1,
): number {
  if (scale.length === 0) return current;
  const index = scale.indexOf(current);
  const start = index === -1 ? 0 : index;
  const next = Math.min(scale.length - 1, Math.max(0, start + direction));
  return scale[next] ?? scale[0] ?? current;
}

export function snapGb(value: number): number {
  if (!Number.isFinite(value)) return GB_STEPS[0];
  let best: number = GB_STEPS[0];
  let bestDistance = Math.abs(value - best);
  for (const step of GB_STEPS) {
    const distance = Math.abs(value - step);
    if (distance < bestDistance) {
      best = step;
      bestDistance = distance;
    }
  }
  return best;
}

export function finderReducer(state: FinderState, action: FinderAction): FinderState {
  switch (action.type) {
    case "set-devices":
      return { ...state, devices: clampDevices(action.devices) };
    case "step-devices":
      return {
        ...state,
        devices: clampDevices(moveOnScale(DEVICE_SCALE, state.devices, action.direction)),
      };
    case "set-gb":
      return { ...state, monthlyGb: snapGb(action.monthlyGb) };
    case "step-gb":
      return {
        ...state,
        monthlyGb: snapGb(moveOnScale(GB_STEPS, state.monthlyGb, action.direction)),
      };
    case "set-usage":
      return { ...state, usageTier: action.usageTier };
    case "set-band":
      return { ...state, deviceBand: action.deviceBand };
    case "focus":
      return { ...state, focusedId: action.id };
    case "reset":
      return INITIAL_FINDER;
    default: {
      const unreachable: never = action;
      return unreachable;
    }
  }
}
