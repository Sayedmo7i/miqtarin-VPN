import { createServer, type Server } from "node:http";

const sample = {
  latest: {
    android: {
      id: 11,
      platform: "android",
      version: "1.4.2",
      download_url: "https://cdn.muqtaren.com/releases/muqtaren-1.4.2.apk",
      mirror_url: "http://files.example/muqtaren-1.4.2.apk",
      sha256: "ab12cd34".repeat(8),
      file_size_bytes: 52_428_800,
      release_notes: "إصدار الشبكة. <script>alert(1)</script>",
      published_at: "2026-11-20T10:00:00Z",
    },
    windows: {
      id: 12,
      platform: "windows",
      version: "2.3.0",
      download_url: "https://cdn.muqtaren.com/releases/muqtaren-2.3.0.exe",
      mirror_url:
        "https://github.com/Sayedmo7i/miqtarin-VPN/releases/download/v2.3.0/muqtaren-2.3.0.exe",
      sha256: "cd34ef56".repeat(8),
      file_size_bytes: 73_400_320,
      release_notes: "مثبت سطح المكتب.",
      published_at: "2026-11-18T10:00:00Z",
    },
    ios_guide: {
      id: 13,
      platform: "ios_guide",
      version: "2026.11",
      download_url: "https://cdn.muqtaren.com/guides/ios-export",
      mirror_url: null,
      sha256: null,
      file_size_bytes: null,
      release_notes: "خطوات استيراد ملف التصدير.",
      published_at: "2026-11-10T08:00:00Z",
    },
  },
  history: [
    {
      id: 10,
      platform: "android",
      version: "1.4.1",
      download_url: "https://cdn.muqtaren.com/releases/muqtaren-1.4.1.apk",
      mirror_url: null,
      sha256: "ab".repeat(32),
      file_size_bytes: 50_000_000,
      release_notes: "إصدار سابق.",
      published_at: "2026-10-01T10:00:00Z",
    },
  ],
};

export default async function globalSetup(): Promise<() => Promise<void>> {
  const port = Number(process.env.PLAYWRIGHT_CATALOG_PORT ?? 3198);
  const server: Server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (req.method === "GET" && url.pathname === "/api/public/releases") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(sample));
      return;
    }
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "not found" }));
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve());
  });

  return async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  };
}
