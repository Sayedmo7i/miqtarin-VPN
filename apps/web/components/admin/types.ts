export type RechargeStatus = "pending" | "approved" | "rejected";
export type SmsLogStatus = "success" | "awaiting_match" | "failed";
export type ReleasePlatform = "android" | "windows" | "ios_guide";
export type PackageSecurity = "reality" | "tls" | "none";
export type PackageNetwork = "tcp" | "ws" | "grpc";

export interface AdminUserSummary {
  id: number | string;
  username: string;
  is_admin?: boolean;
}

export interface AdminSmsOpsSummary {
  last_webhook_at: string | null;
  last_webhook_at_cairo: string | null;
  failures: {
    total: number;
    last_24h: number;
  };
  awaiting_match: number;
  success_last_24h: number;
}

export interface AdminRecharge {
  id: number;
  user_id: number;
  username: string | null;
  amount_egp: number;
  transfer_name: string;
  gateway_code: string;
  status: RechargeStatus | string;
  payment_intent_id: string | null;
  notes: string | null;
  processed_at: string | null;
  created_at: string | null;
}

export interface AdminSmsLog {
  id: number;
  channel: string;
  sender: string | null;
  content: string;
  status: SmsLogStatus | string;
  metadata: Record<string, unknown> | null;
  error_message: string | null;
  recharge_request_id: number | null;
  created_at: string | null;
}

export interface AdminPanelSyncError {
  id: number;
  username: string;
  marzban_username: string | null;
  last_panel_synced_at: string | null;
  last_panel_sync_error: string;
}

export interface AdminDashboardData {
  pending_count: number;
  panel_error_count: number;
  active_entitlements_count: number;
  sms_ops: AdminSmsOpsSummary;
  pending_recharges: AdminRecharge[];
  recent_sms: AdminSmsLog[];
  panel_sync_errors: AdminPanelSyncError[];
}

export interface AdminPackageProfile {
  type: "vless" | string;
  host: string;
  port: number;
  security: PackageSecurity | string;
  sni: string | null;
  alpn: string | null;
  fingerprint: string | null;
  allow_insecure: boolean;
  network: PackageNetwork | string | null;
}

export interface AdminPackage {
  id: number;
  name: string;
  description: string | null;
  traffic_quota_gb: number;
  duration_days: number;
  concurrent_connection_limit: number;
  price_egp: number;
  is_active: boolean;
  connection_profile: AdminPackageProfile;
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminRelease {
  id: number;
  platform: ReleasePlatform | string;
  version: string;
  download_url: string;
  mirror_url: string | null;
  sha256: string | null;
  file_size_bytes: number | null;
  release_notes: string | null;
  is_active: boolean;
  published_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminAccountLatestEntitlement {
  id: number;
  status: string;
  package_name?: string | null;
  traffic_quota_gb?: number;
  traffic_used_gb?: number;
  starts_at?: string | null;
  ends_at?: string | null;
}

export interface AdminAccount {
  id: number;
  username: string;
  email: string | null;
  email_verified: boolean;
  email_verified_at: string | null;
  phone: string | null;
  phone_verified: boolean;
  phone_verified_at: string | null;
  is_admin: boolean;
  marzban_username: string | null;
  last_panel_synced_at: string | null;
  last_panel_sync_error: string | null;
  wallet_balance_egp: number;
  active_entitlements_count: number;
  queued_entitlements_count: number;
  latest_entitlement: AdminAccountLatestEntitlement | null;
  created_at: string | null;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}
