import { adminSession } from "@/lib/admin/auth";
import { database } from "@/lib/admin/db";
import { inquiryStatuses, type Submission } from "@/lib/admin/models";

const csv = (value: unknown) => {
  let text = value instanceof Date ? value.toISOString() : String(value ?? "");
  if (/^[\s]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
};

export async function GET(request: Request) {
  if (!await adminSession()) return new Response(null, { status: 401 });
  const params = new URL(request.url).searchParams;
  const status = params.get("status") || "", formType = params.get("form") || "";
  const rows = (await database()).collection<Submission>("inquiries").find({
    ...(inquiryStatuses.includes(status) && { status }),
    ...(["contact_page", "product_enquiry"].includes(formType) && { formType }),
  }).sort({ createdAt: -1 });
  const fields = ["formType", "name", "email", "phone", "company", "category", "product", "address", "message", "status", "notes", "createdAt"] as const;
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) { controller.enqueue(encoder.encode("\ufeff" + fields.join(",") + "\r\n")); },
    async pull(controller) {
      const row = await rows.next();
      if (!row) { controller.close(); return; }
      controller.enqueue(encoder.encode(fields.map(key => csv(row[key])).join(",") + "\r\n"));
    },
    async cancel() { await rows.close(); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="inquiries.csv"', "Cache-Control": "private, no-store" } });
}
