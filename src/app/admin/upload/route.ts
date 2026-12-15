import { adminSession } from "@/lib/admin/auth";
import { storeImage } from "@/lib/admin/media";
import { sameOrigin } from "@/lib/admin/forms";

export async function POST(request: Request) {
  if (!await adminSession()) return Response.json({ error: "Sign in to upload images." }, { status: 401 });
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length")) > 4_100_000)
    return Response.json({ error: "Choose an image smaller than 4 MB." }, { status: 413 });
  try {
    const form = await request.formData();
    const file = form.get("image");
    if (!(file instanceof File) || !/^image\/(png|jpeg|webp|avif|gif)$/.test(file.type))
      return Response.json({ error: "Choose a PNG, JPEG, WebP, AVIF or GIF image." }, { status: 400 });
    return Response.json({ url: await storeImage(file, form.get("private") === "1" ? "private" : "public") }, { status: 201 });
  } catch {
    return Response.json({ error: "The image could not be processed. Try a valid image smaller than 4 MB." }, { status: 400 });
  }
}
