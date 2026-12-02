import { handlePhoneVerifyOtp } from "@/lib/customer-auth-bff";

export async function POST(request: Request) {
  return handlePhoneVerifyOtp(request);
}
