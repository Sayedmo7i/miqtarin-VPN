import { handleSessionLogout } from "@/lib/bff-handlers";

export async function POST(request: Request) {
  return handleSessionLogout(request, "customer");
}
