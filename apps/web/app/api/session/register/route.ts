import { handleCustomerRegisterAndLogin } from "@/lib/customer-auth-bff";

export async function POST(request: Request) {
  return handleCustomerRegisterAndLogin(request);
}
