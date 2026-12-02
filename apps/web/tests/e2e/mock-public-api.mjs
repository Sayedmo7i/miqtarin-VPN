import http from "node:http";

const port = Number(process.env.MOCK_API_PORT ?? 4010);

const packages = {
  data: [
    {
      id: 1,
      name: "باقة تصفح",
      description: "تصفح خفيف",
      traffic_quota_gb: 50,
      duration_days: 30,
      concurrent_connection_limit: 1,
      price_egp: 49,
    },
    {
      id: 2,
      name: "باقة يومية",
      description: "تصفح يومي",
      traffic_quota_gb: 100,
      duration_days: 30,
      concurrent_connection_limit: 2,
      price_egp: 79,
    },
    {
      id: 3,
      name: "باقة عائلية",
      description: "البيت كله",
      traffic_quota_gb: 300,
      duration_days: 30,
      concurrent_connection_limit: 5,
      price_egp: 199,
    },
    {
      id: 4,
      name: "باقة العمل",
      description: "شغل وأجهزة كتير",
      traffic_quota_gb: 500,
      duration_days: 90,
      concurrent_connection_limit: 8,
      price_egp: 349,
    },
  ],
};

const releases = {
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

const server = http.createServer((req, res) => {
  const path = req.url?.split("?")[0] ?? "/";
  if (path === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end('{"ok":true}');
    return;
  }
  if (path === "/api/public/packages") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(packages));
    return;
  }
  if (path === "/api/public/releases") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(releases));
    return;
  }
  res.writeHead(404, { "content-type": "application/json" });
  res.end('{"message":"not found"}');
});

server.listen(port, "127.0.0.1");
