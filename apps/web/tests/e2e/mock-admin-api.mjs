import http from "node:http";

const port = Number(process.env.MOCK_API_PORT ?? 4022);
const ADMIN_TOKEN = "mock-admin-sanctum-token-12345";

function createInitialState() {
  return {
    nextPkgId: 3,
    nextRelId: 3,
    recharges: [
      {
        id: 101,
        user_id: 21,
        username: "cairo_user1",
        amount_egp: 150,
        transfer_name: "أحمد محمود - 01012345678",
        gateway_code: "vodafone_cash",
        status: "pending",
        payment_intent_id: "pi_101",
        notes: null,
        processed_at: null,
        created_at: "2026-12-01T14:00:00Z",
      },
      {
        id: 102,
        user_id: 22,
        username: "alex_user2",
        amount_egp: 300,
        transfer_name: "sara.instapay@instapay",
        gateway_code: "instapay",
        status: "pending",
        payment_intent_id: "pi_102",
        notes: null,
        processed_at: null,
        created_at: "2026-12-01T15:00:00Z",
      },
      {
        id: 100,
        user_id: 23,
        username: "giza_user3",
        amount_egp: 99,
        transfer_name: "01199887766",
        gateway_code: "vodafone_cash",
        status: "approved",
        payment_intent_id: "pi_100",
        notes: "تمت المطابقة",
        processed_at: "2026-11-30T11:00:00Z",
        created_at: "2026-11-30T10:50:00Z",
      },
    ],
    smsLogs: [
      {
        id: 501,
        channel: "vodafone_cash",
        sender: "VF-Cash",
        content: "تم استلام مبلغ 150 جنيه من رقم 01012345678",
        status: "success",
        metadata: { amount_egp: 150, sender_phone: "01012345678" },
        error_message: null,
        recharge_request_id: 101,
        created_at: "2026-12-01T14:01:00Z",
      },
      {
        id: 502,
        channel: "instapay",
        sender: "InstaPay",
        content: "رسالة غير قابلة للتحليل التلقائي",
        status: "failed",
        metadata: { raw: "unparsed" },
        error_message: "Unable to parse amount",
        recharge_request_id: null,
        created_at: "2026-12-01T13:20:00Z",
      },
    ],
    packages: [
      {
        id: 1,
        name: "باقة التصفح",
        description: "باقة يومية خفيفة",
        traffic_quota_gb: 50,
        duration_days: 30,
        concurrent_connection_limit: 2,
        price_egp: 49,
        is_active: true,
        connection_profile: {
          type: "vless",
          host: "vpn.muqtaren.com",
          port: 443,
          security: "reality",
          sni: "www.cloudflare.com",
          alpn: "h2,http/1.1",
          fingerprint: "chrome",
          allow_insecure: false,
          network: "tcp",
        },
        created_at: "2026-11-01T10:00:00Z",
        updated_at: "2026-11-01T10:00:00Z",
      },
      {
        id: 2,
        name: "باقة العائلة",
        description: "سعة كبيرة لعدة أجهزة",
        traffic_quota_gb: 300,
        duration_days: 30,
        concurrent_connection_limit: 5,
        price_egp: 199,
        is_active: true,
        connection_profile: {
          type: "vless",
          host: "edge2.muqtaren.com",
          port: 443,
          security: "tls",
          sni: "edge2.muqtaren.com",
          alpn: "h2",
          fingerprint: "chrome",
          allow_insecure: false,
          network: "ws",
        },
        created_at: "2026-11-02T10:00:00Z",
        updated_at: "2026-11-02T10:00:00Z",
      },
    ],
    releases: [
      {
        id: 1,
        platform: "android",
        version: "1.4.2",
        download_url: "https://cdn.muqtaren.com/releases/muqtaren-1.4.2.apk",
        mirror_url: null,
        sha256: "a".repeat(64),
        file_size_bytes: 52_428_800,
        release_notes: "تحسينات الاتصال",
        is_active: true,
        published_at: "2026-11-20T10:00:00Z",
        created_at: "2026-11-20T10:00:00Z",
        updated_at: "2026-11-20T10:00:00Z",
      },
      {
        id: 2,
        platform: "ios_guide",
        version: "2026.11",
        download_url: "https://cdn.muqtaren.com/guides/ios",
        mirror_url: null,
        sha256: null,
        file_size_bytes: null,
        release_notes: "دليل الاستيراد",
        is_active: true,
        published_at: "2026-11-10T10:00:00Z",
        created_at: "2026-11-10T10:00:00Z",
        updated_at: "2026-11-10T10:00:00Z",
      },
    ],
    accounts: [
      {
        id: 21,
        username: "cairo_user1",
        email: "cairo1@example.com",
        email_verified: true,
        email_verified_at: "2026-11-01T10:00:00Z",
        phone: "+201012345678",
        phone_verified: true,
        phone_verified_at: "2026-11-01T10:05:00Z",
        is_admin: false,
        marzban_username: "mq_cairo_21",
        last_panel_synced_at: "2026-12-01T12:00:00Z",
        last_panel_sync_error: null,
        wallet_balance_egp: 250,
        active_entitlements_count: 1,
        queued_entitlements_count: 0,
        latest_entitlement: {
          id: 901,
          package_id: 1,
          package_name: "باقة التصفح",
          status: "active",
          starts_at: "2026-11-15T00:00:00Z",
          ends_at: "2026-12-15T00:00:00Z",
          duration_days: 30,
          traffic_quota_gb: 50,
          traffic_used_gb: 12,
          traffic_exhausted: false,
          queue_position: 0,
        },
        created_at: "2026-11-01T09:00:00Z",
      },
      {
        id: 22,
        username: "alex_user2",
        email: "alex2@example.com",
        email_verified: true,
        email_verified_at: "2026-11-05T10:00:00Z",
        phone: null,
        phone_verified: false,
        phone_verified_at: null,
        is_admin: false,
        marzban_username: "mq_alex_22",
        last_panel_synced_at: "2026-12-01T11:30:00Z",
        last_panel_sync_error: "Marzban timeout connecting to upstream node",
        wallet_balance_egp: 0,
        active_entitlements_count: 0,
        queued_entitlements_count: 1,
        latest_entitlement: null,
        created_at: "2026-11-05T09:00:00Z",
      },
    ],
  };
}

let state = createInitialState();

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(data));
}

function requireAdminAuth(req, res) {
  const auth = req.headers.authorization;
  if (auth !== `Bearer ${ADMIN_TOKEN}`) {
    sendJson(res, 401, { message: "Unauthenticated." });
    return false;
  }
  return true;
}

function buildSmsOps() {
  return {
    last_webhook_at: "2026-12-01T14:01:00Z",
    last_webhook_at_cairo: "2026-12-01 16:01",
    failures: {
      total: state.smsLogs.filter((l) => l.status === "failed").length,
      last_24h: state.smsLogs.filter((l) => l.status === "failed").length,
    },
    awaiting_match: state.smsLogs.filter((l) => l.status === "awaiting_match")
      .length,
    success_last_24h: state.smsLogs.filter((l) => l.status === "success").length,
  };
}

function buildPanelErrors() {
  return state.accounts
    .filter((a) => Boolean(a.last_panel_sync_error))
    .map((a) => ({
      id: a.id,
      username: a.username,
      marzban_username: a.marzban_username,
      last_panel_synced_at: a.last_panel_synced_at,
      last_panel_sync_error: a.last_panel_sync_error,
    }));
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
  const path = reqUrl.pathname;
  const method = req.method ?? "GET";

  if (path === "/health") {
    return sendJson(res, 200, { ok: true });
  }

  if (path === "/__reset" && method === "POST") {
    state = createInitialState();
    return sendJson(res, 200, { reset: true });
  }

  if (path === "/api/admin/auth/login" && method === "POST") {
    const body = await readBody(req);
    if (body.username === "admin" && body.password === "AdminPass123!") {
      return sendJson(res, 200, {
        user: { id: 1, username: "admin", is_admin: true },
        token: ADMIN_TOKEN,
      });
    }
    if (body.username === "customer" && body.password === "CustomerPass123!") {
      return sendJson(res, 200, {
        user: { id: 99, username: "customer", is_admin: false },
        token: "non-admin-token",
      });
    }
    return sendJson(res, 401, {
      message: "بيانات الدخول غير صحيحة.",
    });
  }

  if (path === "/api/admin/auth/logout" && method === "POST") {
    return sendJson(res, 200, { ok: true });
  }

  if (path.startsWith("/api/admin/")) {
    if (!requireAdminAuth(req, res)) return;

    if (path === "/api/admin/dashboard" && method === "GET") {
      const pending = state.recharges.filter((r) => r.status === "pending");
      const panelErrors = buildPanelErrors();
      return sendJson(res, 200, {
        data: {
          pending_count: pending.length,
          panel_error_count: panelErrors.length,
          active_entitlements_count: state.accounts.reduce(
            (sum, acc) => sum + acc.active_entitlements_count,
            0,
          ),
          sms_ops: buildSmsOps(),
          pending_recharges: pending,
          recent_sms: state.smsLogs,
          panel_sync_errors: panelErrors,
        },
      });
    }

    if (path === "/api/admin/recharges" && method === "GET") {
      const hasStatusParam = reqUrl.searchParams.has("status");
      const status = hasStatusParam
        ? (reqUrl.searchParams.get("status") ?? "")
        : "pending";
      const filtered =
        status === ""
          ? state.recharges
          : state.recharges.filter((r) => r.status === status);
      return sendJson(res, 200, { data: filtered });
    }

    const approveMatch = path.match(/^\/api\/admin\/recharges\/(\d+)\/approve$/);
    if (approveMatch && method === "POST") {
      const id = Number(approveMatch[1]);
      const rec = state.recharges.find((r) => r.id === id);
      if (!rec) return sendJson(res, 404, { message: "Not found" });
      if (rec.status !== "pending") {
        return sendJson(res, 200, {
          data: rec,
          credited: false,
          already_processed: true,
        });
      }
      rec.status = "approved";
      rec.processed_at = "2026-12-01T16:00:00Z";
      return sendJson(res, 200, {
        data: rec,
        credited: true,
        already_processed: false,
      });
    }

    const rejectMatch = path.match(/^\/api\/admin\/recharges\/(\d+)\/reject$/);
    if (rejectMatch && method === "POST") {
      const id = Number(rejectMatch[1]);
      const rec = state.recharges.find((r) => r.id === id);
      if (!rec) return sendJson(res, 404, { message: "Not found" });
      const body = await readBody(req);
      const reason = typeof body.reason === "string" ? body.reason.trim() : "";
      if (reason.length < 3) {
        return sendJson(res, 422, {
          message: "Validation failed.",
          errors: { reason: ["سبب الرفض قصير جداً."] },
        });
      }
      rec.status = "rejected";
      rec.notes = reason;
      rec.processed_at = "2026-12-01T16:05:00Z";
      return sendJson(res, 200, {
        data: rec,
        already_processed: false,
      });
    }

    if (path === "/api/admin/sms-logs" && method === "GET") {
      const status = (reqUrl.searchParams.get("status") ?? "").trim();
      const filtered = status
        ? state.smsLogs.filter((l) => l.status === status)
        : state.smsLogs;
      return sendJson(res, 200, { data: filtered });
    }

    if (path === "/api/admin/ops/sms-bridge" && method === "GET") {
      return sendJson(res, 200, { data: buildSmsOps() });
    }

    if (path === "/api/admin/ops/panel-sync" && method === "GET") {
      const errors = buildPanelErrors();
      return sendJson(res, 200, {
        data: errors,
      });
    }

    if (path === "/api/admin/packages" && method === "GET") {
      return sendJson(res, 200, { data: state.packages });
    }

    if (path === "/api/admin/packages" && method === "POST") {
      const body = await readBody(req);
      const pkg = {
        id: state.nextPkgId++,
        name: body.name,
        description: body.description ?? null,
        traffic_quota_gb: body.traffic_quota_gb,
        duration_days: body.duration_days,
        concurrent_connection_limit: body.concurrent_connection_limit,
        price_egp: body.price_egp,
        is_active: body.is_active ?? true,
        connection_profile: {
          type: body.profile_type ?? "vless",
          host: body.profile_host,
          port: body.profile_port,
          security: body.profile_security,
          sni: body.profile_sni ?? null,
          alpn: body.profile_alpn ?? null,
          fingerprint: body.profile_fingerprint ?? null,
          allow_insecure: Boolean(body.profile_allow_insecure),
          network: body.profile_network ?? null,
        },
        created_at: "2026-12-01T16:10:00Z",
        updated_at: "2026-12-01T16:10:00Z",
      };
      state.packages.push(pkg);
      return sendJson(res, 201, { data: pkg });
    }

    const pkgMatch = path.match(/^\/api\/admin\/packages\/(\d+)$/);
    if (pkgMatch && method === "PUT") {
      const id = Number(pkgMatch[1]);
      const pkg = state.packages.find((p) => p.id === id);
      if (!pkg) return sendJson(res, 404, { message: "Not found" });
      const body = await readBody(req);
      pkg.name = body.name ?? pkg.name;
      pkg.description = body.description ?? null;
      pkg.traffic_quota_gb = body.traffic_quota_gb ?? pkg.traffic_quota_gb;
      pkg.duration_days = body.duration_days ?? pkg.duration_days;
      pkg.concurrent_connection_limit =
        body.concurrent_connection_limit ?? pkg.concurrent_connection_limit;
      pkg.price_egp = body.price_egp ?? pkg.price_egp;
      pkg.is_active = body.is_active ?? pkg.is_active;
      pkg.connection_profile = {
        type: body.profile_type ?? pkg.connection_profile.type,
        host: body.profile_host ?? pkg.connection_profile.host,
        port: body.profile_port ?? pkg.connection_profile.port,
        security: body.profile_security ?? pkg.connection_profile.security,
        sni: body.profile_sni ?? null,
        alpn: body.profile_alpn ?? null,
        fingerprint: body.profile_fingerprint ?? null,
        allow_insecure: Boolean(body.profile_allow_insecure),
        network: body.profile_network ?? null,
      };
      return sendJson(res, 200, { data: pkg });
    }

    if (pkgMatch && method === "DELETE") {
      const id = Number(pkgMatch[1]);
      state.packages = state.packages.filter((p) => p.id !== id);
      res.writeHead(204);
      res.end();
      return;
    }

    if (path === "/api/admin/releases" && method === "GET") {
      return sendJson(res, 200, { data: state.releases });
    }

    if (path === "/api/admin/releases" && method === "POST") {
      const body = await readBody(req);
      const release = {
        id: state.nextRelId++,
        platform: body.platform,
        version: body.version,
        download_url: body.download_url,
        mirror_url: body.mirror_url ?? null,
        sha256: body.sha256 ?? null,
        file_size_bytes: body.file_size_bytes ?? null,
        release_notes: body.release_notes ?? null,
        is_active: body.is_active ?? true,
        published_at: body.published_at ?? "2026-12-01T16:15:00Z",
        created_at: "2026-12-01T16:15:00Z",
        updated_at: "2026-12-01T16:15:00Z",
      };
      state.releases.unshift(release);
      return sendJson(res, 201, { data: release });
    }

    const relMatch = path.match(/^\/api\/admin\/releases\/(\d+)$/);
    if (relMatch && method === "PUT") {
      const id = Number(relMatch[1]);
      const release = state.releases.find((r) => r.id === id);
      if (!release) return sendJson(res, 404, { message: "Not found" });
      const body = await readBody(req);
      Object.assign(release, {
        platform: body.platform ?? release.platform,
        version: body.version ?? release.version,
        download_url: body.download_url ?? release.download_url,
        mirror_url: body.mirror_url ?? null,
        sha256: body.sha256 ?? null,
        file_size_bytes: body.file_size_bytes ?? null,
        release_notes: body.release_notes ?? null,
        is_active: body.is_active ?? release.is_active,
        published_at: body.published_at ?? release.published_at,
      });
      return sendJson(res, 200, { data: release });
    }

    if (relMatch && method === "DELETE") {
      const id = Number(relMatch[1]);
      state.releases = state.releases.filter((r) => r.id !== id);
      res.writeHead(204);
      res.end();
      return;
    }

    if (path === "/api/admin/accounts" && method === "GET") {
      const q = (reqUrl.searchParams.get("q") ?? "").trim().toLowerCase();
      const filtered = q
        ? state.accounts.filter(
            (a) =>
              a.username.toLowerCase().includes(q) ||
              (a.email ?? "").toLowerCase().includes(q) ||
              (a.phone ?? "").toLowerCase().includes(q) ||
              (a.marzban_username ?? "").toLowerCase().includes(q),
          )
        : state.accounts;
      return sendJson(res, 200, {
        data: filtered,
        meta: {
          current_page: 1,
          last_page: 1,
          per_page: 40,
          total: filtered.length,
        },
      });
    }
  }

  return sendJson(res, 404, { message: "not found" });
});

server.listen(port, "127.0.0.1");
