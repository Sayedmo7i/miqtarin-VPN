export interface PortalUser {
  id: number | string;
  username: string;
  email?: string | null;
  phone?: string | null;
  phone_local?: string | null;
  phone_verified_at?: string | null;
  created_at?: string | null;
}

export interface PortalWallet {
  balance_egp: number;
  currency: string;
}

export interface PortalPackage {
  id: number;
  name: string;
  description: string | null;
  traffic_quota_gb: number;
  duration_days: number;
  concurrent_connection_limit: number;
  price_egp: number;
  profile_sni?: string | null;
  profile_security?: string | null;
}

export interface PaymentGatewayItem {
  id: number;
  name: string;
  code: string;
  gateway_code: string;
  phone: string | null;
  instapay_username: string | null;
  account_holder: string | null;
  account_identifier: string | null;
  bank_type: string | null;
  notes: string | null;
}

export interface PortalRecharge {
  id: number;
  amount_egp: number;
  transfer_name: string;
  gateway_code: string;
  status: string;
  payment_intent_id?: string | null;
  processed_at?: string | null;
  created_at?: string | null;
}

export interface PortalEntitlement {
  id: number;
  package_id: number;
  package_name?: string | null;
  status: string;
  starts_at: string | null;
  ends_at: string | null;
  duration_days: number;
  traffic_quota_gb: number;
  traffic_used_gb: number;
  traffic_exhausted: boolean;
  queue_position: number | null;
}

export interface PortalExportProfile {
  export_profile: string;
  format: string;
}
