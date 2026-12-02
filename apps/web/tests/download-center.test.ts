import { describe, expect, it } from "vitest";
import {
  buildDownloadModel,
  detectDownloadTab,
  EMPTY_RELEASES,
  presentRelease,
  type DownloadReleaseView,
} from "@/components/download/model";
import type { PublicAppRelease, PublicReleasesPayload } from "@/lib/public-catalog";

function release(overrides: Partial<PublicAppRelease> = {}): PublicAppRelease {
  return {
    id: 1,
    platform: "android",
    version: "1.4.2",
    download_url: "https://cdn.muqtaren.com/releases/muqtaren-1.4.2.apk",
    mirror_url: "https://github.com/Sayedmo7i/miqtarin-VPN/releases/download/v1.4.2/muqtaren-1.4.2.apk",
    sha256: "ab".repeat(32),
    file_size_bytes: 52_428_800,
    release_notes: "ملاحظات <script>alert(1)</script>",
    published_at: "2026-11-20T10:00:00Z",
    ...overrides,
  };
}

describe("download center model", () => {
  it("selects the tab from the user agent and keeps a desktop default", () => {
    expect(detectDownloadTab("Mozilla/5.0 (Linux; Android 14) Chrome Mobile")).toBe("android");
    expect(detectDownloadTab("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome")).toBe("windows");
    expect(detectDownloadTab("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)")).toBe("ios");
    expect(detectDownloadTab("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")).toBe("android");
  });

  it("keeps https links and drops every other scheme", () => {
    const view = presentRelease(
      release({
        download_url: "http://files.example/app.apk",
        mirror_url: "javascript:alert(1)",
      }),
    );
    expect(view?.downloadUrl).toBeNull();
    expect(view?.mirrorUrl).toBeNull();
    expect(view?.downloadBlocked).toBe(true);
    expect(view?.mirrorBlocked).toBe(true);
    expect(view?.notes).toBe("ملاحظات <script>alert(1)</script>");
  });

  it("builds quoted verification commands from a safe file name", () => {
    const view = presentRelease(release({ version: '1.4.2";touch /tmp/x' })) as DownloadReleaseView;
    expect(view.certutil).toBe('certutil -hashfile "muqtaren-1.4.2touchtmpx.apk" SHA256');
    expect(view.sha256sum).toBe('sha256sum "muqtaren-1.4.2touchtmpx.apk"');
    expect(view.fileSizeLabel).toBe("50.0 MB");
  });

  it("omits a checksum that is not 64 hex characters", () => {
    const view = presentRelease(release({ sha256: "not-a-hash" }));
    expect(view?.sha256).toBeNull();
    expect(view?.certutil).toBeNull();
  });

  it("shows an empty catalog without inventing a release or a handoff QR", () => {
    const model = buildDownloadModel({
      payload: EMPTY_RELEASES,
      live: true,
      userAgent: "Mozilla/5.0 (Windows NT 10.0)",
    });
    expect(model.initialTab).toBe("windows");
    expect(model.releases.android).toBeNull();
    expect(model.releases.windows).toBeNull();
    expect(model.releases.ios).toBeNull();
    expect(model.apkUrl).toBeNull();
    expect(model.showAndroidQr).toBe(false);
  });

  it("hides the Android QR on a phone and shows it for a desktop APK url", () => {
    const payload: PublicReleasesPayload = {
      latest: {
        android: release(),
        windows: null,
        ios_guide: null,
      },
      history: [],
    };
    const phone = buildDownloadModel({
      payload,
      live: true,
      userAgent: "Mozilla/5.0 (Linux; Android 14) Mobile",
    });
    const desktop = buildDownloadModel({
      payload,
      live: true,
      userAgent: "Mozilla/5.0 (X11; Linux x86_64) Chrome",
    });
    expect(phone.showAndroidQr).toBe(false);
    expect(phone.apkUrl).toBe("https://cdn.muqtaren.com/releases/muqtaren-1.4.2.apk");
    expect(desktop.showAndroidQr).toBe(true);
    expect(desktop.initialTab).toBe("android");
  });
});
