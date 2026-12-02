import { handleSessionLogin } from "@/lib/bff-handlers";

export async function POST(request: Request) {
  return handleSessionLogin(request, "admin");
}
