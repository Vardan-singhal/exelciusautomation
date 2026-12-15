import { Binary, ObjectId } from "mongodb";
import { database, databaseConfigured } from "@/lib/admin/db";
import { sameOrigin, validEmail, value } from "@/lib/admin/forms";
import type { MediaRecord } from "@/lib/admin/media";
import type { Submission } from "@/lib/admin/models";

export async function POST(request: Request) {
  if (!databaseConfigured()) return Response.json({ error: "Online submissions are unavailable." }, { status: 503 });
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length")) > 4_100_000)
    return Response.json({ error: "The résumé must be smaller than 4 MB." }, { status: 413 });
  try {
    const form = await request.formData();
    const kind = value(form, "kind");
    if (kind !== "career" && kind !== "inquiry") return new Response(null, { status: 400 });
    const name = value(form, "name", 100), email = value(form, "email", 254);
    const phone = value(form, "phone", 25), message = value(form, "message", 5000);
    const position = value(form, "position", 150);
    if (!name || !validEmail(email) || (kind === "inquiry" && !message) ||
      (kind === "career" && (!position || phone.replace(/\D/g, "").length < 7))) {
      return Response.json({ error: "Please complete the required fields." }, { status: 400 });
    }
    const db = await database();
    const row: Submission = { name, email, phone, message, notes: "", status: kind === "career" ? "pending" : "unread", createdAt: new Date() };
    if (kind === "inquiry") {
      const source = value(form, "source", 300);
      const requestId = value(form, "requestId");
      if (!/^[a-f\d-]{36}$/i.test(requestId)) return new Response(null, { status: 400 });
      await db.collection<Submission & { _id: string }>("inquiries").updateOne({ _id: requestId }, {
        $setOnInsert: { ...row, formType: source === "/contact" ? "contact_page" : "product_enquiry",
          source, company: value(form, "company", 150), category: value(form, "category", 150),
          product: value(form, "product", 150), address: value(form, "address"),
        },
      }, { upsert: true });
      return Response.json({ saved: true }, { status: 201 });
    }
    const file = form.get("resume");
    if (!(file instanceof File) || !file.size || file.size > 4_000_000)
      return Response.json({ error: "Attach a résumé under 4 MB." }, { status: 400 });
    const bytes = Buffer.from(await file.arrayBuffer());
    const nameOnDisk = file.name.slice(0, 160);
    const extension = nameOnDisk.split(".").pop()?.toLowerCase();
    const valid = (extension === "pdf" && bytes.subarray(0, 5).toString() === "%PDF-") ||
      (extension === "doc" && bytes.subarray(0, 8).toString("hex") === "d0cf11e0a1b11ae1") ||
      (extension === "docx" && bytes.subarray(0, 4).toString("hex") === "504b0304");
    if (!valid) return Response.json({ error: "Attach a valid PDF, DOC or DOCX résumé." }, { status: 400 });
    const fileId = new ObjectId();
    const media = db.collection<MediaRecord>("media");
    await media.insertOne({ _id: fileId, name: nameOnDisk, type: "application/octet-stream", visibility: "private", bytes: new Binary(bytes), createdAt: new Date() });
    try {
      await db.collection<Submission>("applications").insertOne({ ...row, position, resume: fileId.toString(), resumeName: nameOnDisk });
    } catch (error) {
      await media.deleteOne({ _id: fileId });
      throw error;
    }
    return Response.json({ saved: true }, { status: 201 });
  } catch {
    return Response.json({ error: "The submission could not be saved. Please try again." }, { status: 500 });
  }
}
