import { handleEmailUpdate } from "@/lib/customer-auth-bff";

export async function PATCH(request: Request) {
  return handleEmailUpdate(request);
}

export async function PUT(request: Request) {
  return handleEmailUpdate(request);
}
