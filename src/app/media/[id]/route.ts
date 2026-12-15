import { databaseConfigured } from "@/lib/admin/db";
import { mediaResponse } from "@/lib/admin/media";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!databaseConfigured()) return new Response(null, { status: 404 });
  return mediaResponse((await params).id, "public");
}
