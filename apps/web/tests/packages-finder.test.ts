import { describe, expect, it } from "vitest";
import type { PublicPackage } from "@/lib/public-catalog";
import {
  finderReducer,
  INITIAL_FINDER,
  packageMatchesFinder,
  parsePublicPackageList,
  purchaseHref,
  recommendedPackage,
  visiblePackages,
} from "@/components/packages/model";

const browse: PublicPackage = {
  id: 1,
  name: "باقة تصفح",
  description: null,
  traffic_quota_gb: 50,
  duration_days: 30,
  concurrent_connection_limit: 1,
  price_egp: 49,
};

const daily: PublicPackage = {
  id: 2,
  name: "باقة يومية",
  description: "تصفح يومي",
  traffic_quota_gb: 100,
  duration_days: 30,
  concurrent_connection_limit: 2,
  price_egp: 79,
};

const family: PublicPackage = {
  id: 3,
  name: "باقة عائلية",
  description: null,
  traffic_quota_gb: 300,
  duration_days: 30,
  concurrent_connection_limit: 5,
  price_egp: 199,
};

const work: PublicPackage = {
  id: 4,
  name: "باقة العمل",
  description: null,
  traffic_quota_gb: 500,
  duration_days: 90,
  concurrent_connection_limit: 8,
  price_egp: 349,
};

const catalog = [browse, daily, family, work];

describe("public package parsing", () => {
  it("keeps complete rows and drops rows that cannot be shown", () => {
    const parsed = parsePublicPackageList([
      browse,
      { id: 9, name: "   ", price_egp: 10 },
      { id: "x", name: "باقة", price_egp: 10 },
      { ...daily, description: 12 },
    ]);

    expect(parsed).toEqual([browse]);
  });
});

describe("package finder", () => {
  it("recommends the cheapest package that covers the devices and gigabytes", () => {
    const state = { ...INITIAL_FINDER, devices: 3, monthlyGb: 100 };
    expect(packageMatchesFinder(browse, state)).toBe(false);
    expect(packageMatchesFinder(daily, state)).toBe(false);
    expect(packageMatchesFinder(family, state)).toBe(true);
    expect(packageMatchesFinder(work, state)).toBe(true);
    expect(recommendedPackage(catalog, state)?.id).toBe(family.id);
  });

  it("filters the visible list by usage tier and device band", () => {
    const small = visiblePackages(catalog, {
      ...INITIAL_FINDER,
      usageTier: "small",
    });
    expect(small.map((pkg) => pkg.id)).toEqual([browse.id, daily.id]);

    const band = visiblePackages(catalog, {
      ...INITIAL_FINDER,
      deviceBand: "three-five",
    });
    expect(band.map((pkg) => pkg.id)).toEqual([family.id]);

    const plus = visiblePackages(catalog, {
      ...INITIAL_FINDER,
      deviceBand: "six-plus",
    });
    expect(plus.map((pkg) => pkg.id)).toEqual([work.id]);
  });

  it("dims a package whose quota is below the monthly gigabytes", () => {
    const state = { ...INITIAL_FINDER, monthlyGb: 300 };
    expect(packageMatchesFinder(family, state)).toBe(true);
    expect(packageMatchesFinder(daily, state)).toBe(false);
  });

  it("steps gigabytes along the scale from the latest value", () => {
    const once = finderReducer(INITIAL_FINDER, { type: "step-gb", direction: 1 });
    const twice = finderReducer(once, { type: "step-gb", direction: 1 });
    expect(once.monthlyGb).toBe(100);
    expect(twice.monthlyGb).toBe(150);
  });

  it("keeps the device count inside 1 and 8", () => {
    const up = finderReducer(INITIAL_FINDER, { type: "set-devices", devices: 2 });
    expect(up.devices).toBe(2);
    const capped = finderReducer(INITIAL_FINDER, {
      type: "set-devices",
      devices: 40,
    });
    expect(capped.devices).toBe(8);
  });
});

describe("purchase links", () => {
  it("sends a signed-in customer to the portal buy path", () => {
    expect(purchaseHref(3, true)).toBe("/portal?buy=3");
  });

  it("sends a visitor through login with the portal buy path preserved", () => {
    const href = purchaseHref(3, false);
    const url = new URL(href, "http://vpn.muqtaren.com");
    expect(url.pathname).toBe("/login");
    expect(url.searchParams.get("next")).toBe("/portal?buy=3");
  });
});
