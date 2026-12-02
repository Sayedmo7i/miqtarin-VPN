import { handleGoogleRedirect } from "@/lib/customer-auth-bff";

export async function GET(request: Request) {
  return handleGoogleRedirect(request);
}
