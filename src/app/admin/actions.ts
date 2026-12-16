"use server";

import { MongoServerError, ObjectId } from "mongodb";
import { lstat } from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { changeAdminCredentials, requireAdmin, signIn, signOut } from "@/lib/admin/auth";
import { baselineRecord, blogRouteFilter, blogSourceSlug, contentKey } from "@/lib/admin/content";
import { blogSlugFromTitle, slugMaxLength } from "@/lib/admin/blog-slug";
import { database } from "@/lib/admin/db";
import { blogFields, contactFields, fixedPages, pageFields } from "@/lib/admin/editor";
import { safeUrl, validEmail, value } from "@/lib/admin/forms";
import { applicationStatuses, inquiryStatuses, type ContentKind, type ContentRecord, type ContentStatus, type Submission } from "@/lib/admin/models";
import type { MediaRecord } from "@/lib/admin/media";
import { cleanMarkup, readEditorField, richMetadataFields } from "@/lib/admin/rich-text";
import { contact } from "@/data/site";
import { findPage, getCanonical } from "@/lib/content";

export async function login(form: FormData) {
  let granted = false;
  try {
    const password = form.get("password");
    granted = typeof password === "string" && await signIn(value(form, "username", 254), password);
  } catch {
    redirect("/admin/login?error=unavailable");
  }
  redirect(granted ? "/admin/dashboard" : "/admin/login?error=credentials");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

export async function saveAdminCredentials(form: FormData) {
  const session = await requireAdmin();
  const settings = "/admin/account-settings?error=";
  const submittedUsername = form.get("username");
  const username = typeof submittedUsername === "string" ? submittedUsername.trim() : "";
  const currentPassword = form.get("currentPassword");
  const newPassword = form.get("newPassword");
  const confirmation = form.get("confirmPassword");

  if (!username || username.length > 254 || /[\u0000-\u001f\u007f]/.test(username)) redirect(settings + "username");
  if (typeof currentPassword !== "string" || !currentPassword || currentPassword.length > 512) redirect(settings + "current-password");
  if (typeof newPassword !== "string" || newPassword.length > 512 || (newPassword && newPassword.length < 12)) redirect(settings + "new-password");
  if (confirmation !== newPassword) redirect(settings + "password-match");

  const result = await changeAdminCredentials(session, username, currentPassword, newPassword).catch(() => "unavailable");
  if (result === "saved") redirect("/admin/login?credentials=updated");
  redirect(settings + result);
}

const routeOf = (kind: ContentKind) => kind === "page" ? "/admin/pages" : "/admin/blogs";
const urlFields = new Set(["banner_image", "product_image", "og_image", "canonical_url", "featured_image"]);

const reservedSlugs = new Set(["admin", "api", "media", "index", "blog", "page", "404", "sitemap", "robots", "feed", "managed-sitemap.xml"]);

async function publicPathExists(slug: string) {
  try {
    await lstat(path.join(process.cwd(), "public", slug));
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}

export async function saveContent(form: FormData) {
  await requireAdmin();
  const kind: ContentKind = value(form, "kind") === "blog" ? "blog" : "page";
  const route = routeOf(kind);
  const editing = form.get("original") !== null;
  const currentSlug = value(form, "original", slugMaxLength).toLowerCase();
  const submittedSlug = value(form, "slug", slugMaxLength + 1).toLowerCase();
  const title = value(form, "title", 12_000);
  const slug = editing && kind === "page" ? currentSlug :
    submittedSlug || (!editing && kind === "blog" ? blogSlugFromTitle(title) : "");
  const editorUrl = editing ? route + "/edit/" + encodeURIComponent(currentSlug || "_home") : route + "/new";
  const moving = editing && slug !== currentSlug;
  if (kind === "blog" && (!title || !/^\d{4}-\d{2}-\d{2}$/.test(value(form, "blog_date"))))
    redirect(editorUrl + "?error=required");
  if ((!editing || kind === "blog" || slug) && (slug.length > slugMaxLength || !/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(slug)))
    redirect(editorUrl + "?error=slug");
  const records = (await database()).collection<ContentRecord>("content");
  const previous = editing ? await records.findOne(kind === "blog" ? blogRouteFilter(currentSlug) : { _id: contentKey(kind, currentSlug) }) : null;
  if (previous && previous.slug !== currentSlug) redirect(route + "?error=stale");
  const sourceSlug = previous?.kind === "blog" ? blogSourceSlug(previous) : editing ? currentSlug : slug;
  const original = editing ? baselineRecord(kind, sourceSlug, currentSlug) : undefined;
  const id = previous?._id ?? contentKey(kind, sourceSlug);
  if (editing && !previous && !original) redirect(route);
  if (editing && value(form, "revision") !== (previous?.updatedAt?.toISOString() || ""))
    redirect(editorUrl + "?error=stale");
  const priorRoutes = previous?.routeKey ? [previous.routeKey].flat() : [];
  if ((!editing || moving) && !priorRoutes.includes(slug) && (
    fixedPages.has(slug) || reservedSlugs.has(slug) || slug.endsWith(".php") ||
    baselineRecord("page", slug) || baselineRecord("blog", slug) ||
    await records.findOne({ $or: [{ slug }, { routeKey: slug }] }) || await publicPathExists(slug)
  )) redirect(editorUrl + "?error=duplicate");

  const requestedStatus = value(form, "status");
  const status: ContentStatus = kind === "page" && fixedPages.has(slug) ? "published" :
    requestedStatus === "published" || requestedStatus === "archived" ? requestedStatus : "draft";
  const fields: Record<string, string> = {};
  const definitions = kind === "page" ? pageFields : blogFields;
  for (const name of Object.keys(definitions)) {
    if (!form.has(name)) continue;
    const baseline = original?.fields[name] ?? "";
    if (richMetadataFields.has(name)) {
      const htmlKey = name + "_html";
      const priorHtml = previous?.fields[htmlKey];
      const priorText = previous?.fields[name];
      const updated = readEditorField(form, name, priorText ?? baseline, priorHtml);
      const text = updated ? updated.text.slice(0, 12_000) : priorText ?? baseline;
      const html = updated ? updated.html : priorHtml;
      if (text !== baseline) fields[name] = text;
      if (html) fields[htmlKey] = html;
      continue;
    }
    let input = name === "content" ? String(form.get(name) ?? "").slice(0, 700_000) : value(form, name, 12_000);
    if (input.replace(/\r\n/g, "\n") === baseline.replace(/\r\n/g, "\n")) continue;
    if (name === "content") input = cleanMarkup(input);
    if (urlFields.has(name) && input) {
      // Legacy image values can be relative to the public directory.
      const normalized = name !== "canonical_url" && /^(images|admin|profile|new-images)\//.test(input) ? "/" + input : input;
      const safe = safeUrl(normalized);
      if (!safe || (name === "canonical_url" && !safe.startsWith("https://"))) redirect(editorUrl + "?error=url");
      if (moving && name === "canonical_url" && safe === getCanonical(currentSlug, Boolean(findPage(currentSlug)))) continue;
      input = safe;
    }
    if (name === "schema_type" && input && !/^[A-Za-z][A-Za-z0-9]{0,70}$/.test(input)) redirect(editorUrl + "?error=schema");
    fields[name] = input;
  }
  if (kind === "page" && slug && (!value(form, "page_name") || !value(form, "heading")))
    redirect(editorUrl + "?error=required");
  try {
    await records.createIndex({ routeKey: 1 }, { unique: true, sparse: true });
    // Keep the document ID and reserve all previous URLs with the same unique index.
    const routeKey = moving ? [...new Set([slug, currentSlug, ...priorRoutes])] : previous?.routeKey ?? (!original ? slug : undefined);
    const updatedAt = new Date(Math.max(Date.now(), (previous?.updatedAt?.getTime() ?? 0) + 1));
    const document = { _id: id, kind, slug, status, fields, updatedAt, ...(routeKey !== undefined && { routeKey }) };
    if (previous) {
      const update = await records.replaceOne({ _id: id, slug: currentSlug, updatedAt: previous.updatedAt ?? { $exists: false } }, document);
      if (!update.matchedCount) redirect(editorUrl + "?error=stale");
    } else await records.insertOne(document);
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      redirect(editorUrl + "?error=" + (editing && error.keyPattern?._id ? "stale" : "duplicate"));
    }
    throw error;
  }
  revalidatePath("/", "layout");
  redirect(route + "?saved=1");
}

export async function archiveContent(form: FormData) {
  await requireAdmin();
  const kind = value(form, "kind") === "blog" ? "blog" : "page";
  const slug = value(form, "slug", slugMaxLength).toLowerCase();
  const route = routeOf(kind);
  if (kind === "page" && fixedPages.has(slug)) redirect(route + "?error=protected");
  const db = await database();
  const entries = db.collection<ContentRecord>("content");
  const previous = await entries.findOne(kind === "blog" ? blogRouteFilter(slug) : { _id: contentKey(kind, slug) });
  if (previous && previous.slug !== slug) redirect(route + "?error=stale");
  if (!previous && !baselineRecord(kind, slug)) redirect(route);
  const updatedAt = new Date(Math.max(Date.now(), (previous?.updatedAt?.getTime() ?? 0) + 1));
  try {
    const archived = await entries.updateOne({ _id: previous?._id ?? contentKey(kind, slug), slug, updatedAt: previous?.updatedAt ?? { $exists: false } }, {
      $set: { status: "archived", updatedAt },
      $setOnInsert: { kind, fields: {} },
    }, { upsert: !previous });
    if (!archived.matchedCount && !archived.upsertedCount) redirect(route + "?error=stale");
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) redirect(route + "?error=stale");
    throw error;
  }
  revalidatePath("/", "layout");
  redirect(route + "?saved=1");
}

export async function saveContact(form: FormData) {
  await requireAdmin();
  const settings = (await database()).collection<{ _id: string; fields: Record<string, string> }>("settings");
  const previous = (await settings.findOne({ _id: "contact" }))?.fields;
  const fields: Record<string, string> = {};
  for (const name of Object.keys(contactFields)) {
    if (name === "contact_intro") {
      const priorText = previous?.contact_intro ?? contact.contact_intro;
      const updated = readEditorField(form, name, priorText, previous?.contact_intro_html);
      fields.contact_intro = updated?.text ?? priorText;
      const html = updated?.html ?? previous?.contact_intro_html;
      if (html) fields.contact_intro_html = html;
      continue;
    }
    const text = value(form, name, 2000);
    if (text && name.startsWith("email_") && !validEmail(text)) redirect("/admin/contact-settings?error=email");
    if (text && name === "map_embed_url" && !/^https:\/\/(?:www\.)?google\.com\/maps\/embed(?:[/?]|$)/i.test(text))
      redirect("/admin/contact-settings?error=map");
    if (text && (name.endsWith("_url") || name === "map_link" || name === "contact_banner")) {
      const safe = safeUrl(name === "contact_banner" && text.startsWith("images/") ? "/" + text : text);
      if (!safe) redirect("/admin/contact-settings?error=url");
      fields[name] = safe;
    } else fields[name] = text;
  }
  await settings.updateOne({ _id: "contact" }, { $set: { fields } }, { upsert: true });
  revalidatePath("/", "layout");
  redirect("/admin/contact-settings?saved=1");
}

export async function manageSubmission(form: FormData) {
  await requireAdmin();
  const career = value(form, "type") === "career";
  const path = career ? "/admin/career-applications" : "/admin/inquiries";
  const db = await database();
  const entries = db.collection<Submission & { _id: ObjectId | string }>(career ? "applications" : "inquiries");
  const action = value(form, "action");
  if (action === "review-all") {
    await entries.updateMany({ status: career ? "pending" : "unread" }, { $set: { status: career ? "reviewed" : "read" } });
    redirect(path + "?saved=1");
  }
  const key = value(form, "id");
  const id = ObjectId.isValid(key) ? new ObjectId(key) : /^[a-f\d-]{36}$/i.test(key) ? key : null;
  if (!id) redirect(path);
  if (action === "delete") {
    const deleted = await entries.findOneAndDelete({ _id: id });
    if (career && deleted?.resume && ObjectId.isValid(deleted.resume))
      await db.collection<MediaRecord>("media").deleteOne({ _id: new ObjectId(deleted.resume), visibility: "private" });
  } else {
    const status = value(form, "status");
    if (!(career ? applicationStatuses : inquiryStatuses).includes(status)) redirect(path + "?error=status");
    const entry = await entries.findOne({ _id: id }, { projection: { notes: 1, notesHtml: 1 } });
    if (entry) {
      const notes = readEditorField(form, "notes", entry.notes, entry.notesHtml);
      await entries.updateOne({ _id: id }, { $set: { status, ...(notes && { notes: notes.text.slice(0, 5000), notesHtml: notes.html }) } });
    }
  }
  redirect(path + "?saved=1");
}
