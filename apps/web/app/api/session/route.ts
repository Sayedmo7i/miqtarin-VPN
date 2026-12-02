import { handleSessionStatus } from "@/lib/bff-handlers";

export async function GET(request: Request) {
  return handleSessionStatus(request, "customer");
}
