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
  res.writeHead(404, { "content-type": "application/json" });
  res.end('{"message":"not found"}');
});

server.listen(port, "127.0.0.1");
