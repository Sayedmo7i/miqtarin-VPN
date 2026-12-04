import { describe, expect, it } from "vitest";
import { buildLandingCatalog, formatLandingEgp } from "@/components/landing/catalog-view";
import { AR_DAYS, AR_DEVICES, arCount } from "@/components/landing/scroll-cinema/ar-digits";
import {
  beamMode,
  phaseAfterConnect,
  phaseAfterDisconnect,
  phaseAfterHandshakeTick,
  phaseLabel,
  switchChecked,
} from "@/components/landing/tunnel-model";
import type { PublicPackage, PublicReleasesPayload } from "@/lib/public-catalog";

const emptyReleases: PublicReleasesPayload = {
  latest: { android: null, windows: null, ios_guide: null },
  history: [],
};

function pkg(overrides: Partial<PublicPackage> = {}): PublicPackage {
  return {
    id: 7,
    name: "باقة الشهر",
    description: "حصة شهرية",
    traffic_quota_gb: 100,
    duration_days: 30,
    concurrent_connection_limit: 2,
    price_egp: 1500,
    ...overrides,
  };
}

describe("tunnel phase", () => {
  it("starts a handshake when motion is allowed", () => {
    expect(phaseAfterConnect(false)).toBe("handshake");
    expect(phaseAfterHandshakeTick()).toBe("connected");
    expect(phaseLabel("connected")).toBe("متصل");
    expect(switchChecked("handshake")).toBe(true);
  });

  it("skips the handshake when motion is reduced", () => {
    expect(phaseAfterConnect(true)).toBe("connected");
    expect(beamMode("connected", true)).toBe("static-end");
    expect(beamMode("connected", false)).toBe("travel");
    expect(beamMode("disconnected", false)).toBe("idle");
  });

  it("returns to disconnected from any phase", () => {
    expect(phaseAfterDisconnect()).toBe("disconnected");
    expect(switchChecked("disconnected")).toBe(false);
    expect(phaseLabel("disconnected")).toBe("غير متصل");
  });
});

describe("arabic counts", () => {
  it("agrees the noun with the number", () => {
    expect(arCount(1, AR_DEVICES)).toBe("جهاز واحد");
    expect(arCount(2, AR_DEVICES)).toBe("جهازان");
    expect(arCount(5, AR_DEVICES)).toBe("٥ أجهزة");
    expect(arCount(30, AR_DAYS)).toBe("٣٠ يومًا");
    expect(arCount(90, AR_DAYS)).toBe("٩٠ يومًا");
    expect(arCount(100, AR_DAYS)).toBe("١٠٠ يوم");
  });
});

describe("landing catalog view", () => {
  it("formats prices in Egyptian pounds", () => {
    expect(formatLandingEgp(1500)).toBe("1,500 ج.م");
  });

  it("maps a live package and a safe download url", () => {
    const view = buildLandingCatalog(
      { live: true, data: [pkg(), pkg({ id: 8, name: "   " })] },
      {
        live: true,
        data: {
          latest: {
            android: {
              id: 1,
              platform: "android",
              version: "1.4.0",
              download_url: "https://downloads.muqtaren.com/app.apk",
              mirror_url: null,
              sha256: null,
              file_size_bytes: 2048,
              release_notes: null,
              published_at: null,
            },
            windows: null,
            ios_guide: null,
          },
          history: [],
        },
      },
    );

    expect(view.packages.status).toBe("live");
    expect(view.packages.teasers).toHaveLength(1);
    expect(view.packages.teasers[0]?.priceLabel).toBe("1,500 ج.م");
    expect(view.packages.teasers[0]?.quotaLabel).toBe("100 GB");
    expect(view.packages.teasers[0]).toMatchObject({ durationDays: 30, connections: 2 });
    expect(view.downloads.links[0]).toMatchObject({
      platform: "android",
      href: "https://downloads.muqtaren.com/app.apk",
      external: true,
      action: "حمّل أندرويد",
      note: "الإصدار 1.4.0",
    });
    expect(view.downloads.links[1]?.href).toBe("/download");
    expect(view.downloads.links[2]?.note).toBe("ملف الكونفج غير منشور بعد.");
  });

  it("drops unsafe download urls and reports an offline catalog", () => {
    const view = buildLandingCatalog(
      { live: false, data: [] },
      {
        live: true,
        data: {
          ...emptyReleases,
          latest: {
            ...emptyReleases.latest,
            windows: {
              id: 2,
              platform: "windows",
              version: "0.9.0",
              download_url: "http://insecure.example/setup.exe",
              mirror_url: null,
              sha256: null,
              file_size_bytes: null,
              release_notes: null,
              published_at: null,
            },
          },
        },
      },
    );

    expect(view.packages.status).toBe("offline");
    expect(view.packages.teasers).toEqual([]);
    expect(view.downloads.status).toBe("live");
    expect(view.downloads.links.find((link) => link.platform === "windows")).toMatchObject({
      href: "/download",
      external: false,
      action: "صفحة التحميل",
      note: "الإصدار 0.9.0",
    });
  });

  it("names an empty live catalog without inventing a price", () => {
    const view = buildLandingCatalog(
      { live: true, data: [] },
      { live: false, data: emptyReleases },
    );

    expect(view.packages.status).toBe("empty");
    expect(view.downloads.status).toBe("offline");
    expect(view.downloads.links).toHaveLength(3);
    expect(view.downloads.links.every((link) => link.href === "/download")).toBe(true);
    expect(view.downloads.links[0]?.note).toBe("تعذّر جلب الإصدار. افتح صفحة التحميل.");
  });
});
