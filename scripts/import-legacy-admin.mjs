import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { Binary, MongoClient, ObjectId } from "mongodb";
import { sqlParse } from "./legacy-sql.mjs";
import { configureMongoDns } from "../src/lib/admin/mongodb-dns.mjs";

const legacyRoot = await fs.realpath(process.argv[2] || "../Previous");
const sqlPath = process.argv[3] || path.join(legacyRoot, "jaikvikc_exelcius.sql");
const uri = process.env.MONGODB_URI?.trim();
if (!uri) throw new Error("Set MONGODB_URI in the server environment before importing.");

const tables = sqlParse(await fs.readFile(sqlPath, "utf8"));
configureMongoDns();
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
const db = client.db(process.env.MONGODB_DB || "exelcius_automation");
const legacyId = (table, id) => new ObjectId(createHash("sha256").update("exelcius-legacy:" + table + ":" + id).digest("hex").slice(0, 24));
const replaceDate = (value) => {
  const date = new Date((value || "").replace(" ", "T") + "+05:30");
  return Number.isNaN(date.valueOf()) ? new Date(0) : date;
};
const common = (row) => ({
  name: row.name || "", email: row.email || "", phone: row.phone || row.mobile || "",
  message: row.message || "", notes: row.notes || "", createdAt: replaceDate(row.created_at),
});

let inquiries = 0, applications = 0, resumes = 0, missingResumes = 0, categories = 0;
try {
  for (const row of tables.contact_inquiries || []) {
    const result = await db.collection("inquiries").updateOne({ _id: legacyId("inquiries", row.id) }, {
      $setOnInsert: { ...common(row), formType: row.form_type, company: row.company, category: row.category,
        product: row.product, address: row.address, status: row.status || "unread" },
    }, { upsert: true });
    inquiries += result.upsertedCount;
  }
  for (const row of tables.career_applications || []) {
    const id = legacyId("applications", row.id);
    if (await db.collection("applications").findOne({ _id: id })) continue;
    let resume;
    if (row.resume_path) {
      try {
        const source = await fs.realpath(path.resolve(legacyRoot, row.resume_path.replace(/^[/\\]+/, "")));
        const relative = path.relative(legacyRoot, source);
        if (path.isAbsolute(relative) || relative.startsWith(".." + path.sep) || relative === "..") throw new Error("Path outside source");
        const stats = await fs.stat(source);
        if (!stats.isFile() || stats.size > 8_000_000) throw new Error("Unsupported résumé file");
        const fileId = legacyId("resumes", row.id);
        const result = await db.collection("media").updateOne({ _id: fileId }, { $setOnInsert: {
          name: (row.resume_original_name || path.basename(source)).slice(0, 160), type: "application/octet-stream",
          visibility: "private", bytes: new Binary(await fs.readFile(source)), createdAt: replaceDate(row.created_at),
        } }, { upsert: true });
        resumes += result.upsertedCount;
        resume = fileId.toHexString();
      } catch (error) {
        if (error?.name?.startsWith("Mongo")) throw error;
        missingResumes++;
      }
    }
    const result = await db.collection("applications").updateOne({ _id: id }, { $setOnInsert: {
      ...common(row), position: row.position || "", status: row.status || "pending",
      ...(resume && { resume, resumeName: row.resume_original_name }),
    } }, { upsert: true });
    applications += result.upsertedCount;
  }
  for (const row of tables.blog_categories || []) {
    const result = await db.collection("blog_categories").updateOne({ _id: row.id }, {
      $setOnInsert: { name: row.name, status: row.status || "active" },
    }, { upsert: true });
    categories += result.upsertedCount;
  }
  console.log(JSON.stringify({ inquiries, applications, resumes, missingResumes, categories }));
} finally {
  await client.close();
}
