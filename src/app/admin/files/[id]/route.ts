import { adminSession } from "@/lib/admin/auth";
import { mediaResponse } from "@/lib/admin/media";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await adminSession()) return new Response(null, { status: 401 });
  return mediaResponse((await params).id, "private", new URL(request.url).searchParams.get("inline") === "1");
}
