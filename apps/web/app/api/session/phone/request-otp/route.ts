import { handlePhoneRequestOtp } from "@/lib/customer-auth-bff";

export async function POST(request: Request) {
  return handlePhoneRequestOtp(request);
}
