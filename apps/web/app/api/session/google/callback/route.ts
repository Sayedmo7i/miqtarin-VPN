import { handleGoogleCallback } from "@/lib/customer-auth-bff";

export async function POST(request: Request) {
  return handleGoogleCallback(request);
}
