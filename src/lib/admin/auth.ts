import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { database, databaseConfigured } from "./db";

const cookieName = "exelcius-admin";
const lifetime = 60 * 60 * 8;
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
type Session = { _id: string; username: string; credentials: string; expiresAt: Date };
type LoginAttempts = { _id: string; count: number; expiresAt: Date };

export function adminConfigured() {
  return databaseConfigured() && Boolean(process.env.ADMIN_USERNAME?.trim()) &&
    (process.env.ADMIN_PASSWORD?.length ?? 0) >= 12 && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32;
}

function credentialVersion(username = process.env.ADMIN_USERNAME ?? "", password = process.env.ADMIN_PASSWORD ?? "") {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET ?? "").update(username + "\0" + password).digest("hex");
}

export async function adminSession() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!adminConfigured() || !token || !/^[a-f0-9]{64}$/.test(token)) return null;
  return (await database()).collection<Session>("admin_sessions").findOne({
    _id: digest(token), credentials: credentialVersion(), expiresAt: { $gt: new Date() },
  });
}

export async function requireAdmin() {
  const session = await adminSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function signIn(username: string, password: string) {
  if (!adminConfigured() || username.length > 254 || password.length > 512) return false;
  const db = await database();
  const requestHeaders = await headers();
  const clientAddress = requestHeaders.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  const windowMs = 15 * 60 * 1000;
  const windowStart = Math.floor(Date.now() / windowMs) * windowMs;
  const attempts = db.collection<LoginAttempts>("admin_login_attempts");
  const sessions = db.collection<Session>("admin_sessions");
  await Promise.all([
    attempts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
  const key = digest(clientAddress + ":" + windowStart);
  const entry = await attempts.findOneAndUpdate(
    { _id: key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowStart + windowMs) } },
    { upsert: true, returnDocument: "after" },
  );
  if (!entry || entry.count > 10) return false;
  const claimed = credentialVersion(username, password);
  const credentials = credentialVersion();
  if (!timingSafeEqual(Buffer.from(claimed, "hex"), Buffer.from(credentials, "hex"))) return false;
  const jar = await cookies();
  const previous = jar.get(cookieName)?.value;
  if (previous) await sessions.deleteOne({ _id: digest(previous) });
  const token = randomBytes(32).toString("hex");
  await sessions.insertOne({ _id: digest(token), username, credentials, expiresAt: new Date(Date.now() + lifetime * 1000) });
  await attempts.deleteOne({ _id: key });
  jar.set(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admin", maxAge: lifetime });
  return true;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token && databaseConfigured()) {
    await (await database()).collection<Session>("admin_sessions").deleteOne({ _id: digest(token) });
  }
  jar.set(cookieName, "", { path: "/admin", maxAge: 0 });
}
