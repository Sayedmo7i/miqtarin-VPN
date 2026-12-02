import { handleCustomerRegister } from "@/lib/bff-handlers";

export async function POST(request: Request) {
  return handleCustomerRegister(request);
}
