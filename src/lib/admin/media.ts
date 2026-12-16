import { Binary, ObjectId } from "mongodb";
import sharp from "sharp";
import { database } from "./db";

export type MediaRecord = {
  _id: ObjectId;
  name: string;
  type: string;
  visibility: "public" | "private";
  bytes: Binary;
  createdAt: Date;
};

const publicImageLimit = 100_000;

async function optimizePublicImage(input: Buffer) {
  const image = sharp(input, { limitInputPixels: 25_000_000 }).rotate();
  for (const width of [1800, 1440, 1080, 800, 600, 400]) {
    const resized = image.clone().resize({ width, height: width, fit: "inside", withoutEnlargement: true });
    for (const quality of [84, 76, 68, 60]) {
      const output = await resized.clone().webp({ quality, effort: 4, smartSubsample: true }).toBuffer();
      if (output.length < publicImageLimit) return output;
    }
  }
  throw new Error("The optimized image is larger than 100 KB. Choose a smaller image.");
}

export async function storeImage(file: File, visibility: MediaRecord["visibility"] = "public") {
  if (!file.size || file.size > 4_000_000) throw new Error("Choose an image smaller than 4 MB.");
  const input = Buffer.from(await file.arrayBuffer());
  const pipeline = sharp(input, { limitInputPixels: 25_000_000 }).rotate().resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true });
  let output = visibility === "public" ? await optimizePublicImage(input) : await pipeline.webp({ quality: 80 }).toBuffer();
  if (visibility === "private" && output.length >= 500_000) output = await pipeline.resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 65 }).toBuffer();
  if (output.length >= 500_000) throw new Error("The optimized image is larger than 500 KB. Choose a smaller image.");
  const id = new ObjectId();
  const stem = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 100);
  await (await database()).collection<MediaRecord>("media").insertOne({
    _id: id, name: (stem || "image") + ".webp", type: "image/webp", visibility, bytes: new Binary(output), createdAt: new Date(),
  });
  return imageUrl(id, visibility);
}

export function imageUrl(id: ObjectId, visibility: MediaRecord["visibility"]) {
  return visibility === "private" ? "/admin/files/" + id + "?inline=1" : "/media/" + id;
}

export async function mediaResponse(id: string, visibility: MediaRecord["visibility"], inline = false) {
  if (!ObjectId.isValid(id)) return new Response(null, { status: 404 });
  const record = await (await database()).collection<MediaRecord>("media").findOne({ _id: new ObjectId(id), visibility });
  if (!record) return new Response(null, { status: 404 });
  const input = Buffer.from(record.bytes.value());
  const optimize = visibility === "public" && (record.type !== "image/webp" || input.length >= publicImageLimit);
  const output = optimize ? await optimizePublicImage(input) : input;
  return new Response(Uint8Array.from(output), {
    headers: {
      "Content-Type": optimize ? "image/webp" : record.type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": visibility === "public" ? "public, max-age=31536000, immutable" : "private, no-store",
      ...(visibility === "private" && (!inline || record.type !== "image/webp") && {
        "Content-Disposition": 'attachment; filename="' + record.name.replace(/[^a-zA-Z0-9._ -]/g, "_") + '"',
      }),
    },
  });
}
