import { adminSession } from "@/lib/admin/auth";
import { database } from "@/lib/admin/db";
import { imageUrl, type MediaRecord } from "@/lib/admin/media";
import manifest from "@/data/image-manifest.json";

const publicImages = [...new Set(Object.values(manifest))].filter(url => url.endsWith(".webp"));

export async function GET(request: Request) {
  if (!await adminSession()) return new Response(null, { status: 401 });
  const params = new URL(request.url).searchParams;
  const query = (params.get("q") || "").trim().toLowerCase().slice(0, 100);
  const visibility = params.get("private") === "1" ? "private" : "public";
  const uploads = await (await database()).collection<MediaRecord>("media").find({ visibility, type: "image/webp" })
    .project<Pick<MediaRecord, "_id" | "name">>({ name: 1 }).sort({ createdAt: -1 }).toArray();
  return Response.json([
    ...uploads.filter(image => image.name.toLowerCase().includes(query)).map(image => imageUrl(image._id, visibility)),
    ...(visibility === "public" ? publicImages.filter(url => url.toLowerCase().includes(query)).map(url => url.split("/").map(encodeURIComponent).join("/")) : []),
  ].slice(0, 48));
}
