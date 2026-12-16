import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { MongoServerError, type Db } from "mongodb";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { database, databaseConfigured } from "./db";

const cookieName = "exelcius-admin";
const lifetime = 60 * 60 * 8;
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const accountId = "admin";
const authIndexes = new WeakMap<Db, Promise<unknown>>();
type Session = { _id: string; username: string; credentials: string; expiresAt: Date };
type LoginAttempts = { _id: string; count: number; expiresAt: Date };
type StoredAccount = { _id: string; username: string; salt: string; passwordHash: string; revision: string };
type AdminAccount = { username: string; version: string; stored: StoredAccount | null };

function authAvailable() {
  return databaseConfigured() && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32;
}

function credentialVersion(value: string) {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET ?? "").update(value).digest("hex");
}

function accounts(db: Db) {
  return db.collection<StoredAccount>("admin_credentials");
}

async function adminAccount(db: Db): Promise<AdminAccount | null> {
  const stored = await accounts(db).findOne({ _id: accountId });
  if (stored) {
    return { username: stored.username, version: credentialVersion("mongodb:" + stored.revision), stored };
  }
  const username = process.env.ADMIN_USERNAME ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!bootstrapConfigured()) return null;
  return { username, version: credentialVersion(username + "\0" + password), stored: null };
}

function bootstrapConfigured() {
  return Boolean(process.env.ADMIN_USERNAME?.trim()) && (process.env.ADMIN_PASSWORD?.length ?? 0) >= 12;
}

export async function adminConfigured() {
  return authAvailable() && (bootstrapConfigured() || Boolean(await adminAccount(await database())));
}

function hashPassword(password: string, salt: string) {
  const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, Buffer.from(salt, "hex"), 64, options, (error, hash) => {
      if (error) reject(error);
      else resolve(hash);
    });
  });
}

async function verifyPassword(account: AdminAccount, password: string) {
  if (account.stored) {
    const hash = await hashPassword(password, account.stored.salt);
    return timingSafeEqual(hash, Buffer.from(account.stored.passwordHash, "hex"));
  }
  const claimed = credentialVersion(account.username + "\0" + password);
  return timingSafeEqual(Buffer.from(claimed, "hex"), Buffer.from(account.version, "hex"));
}

export async function adminSession() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!authAvailable() || !token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const db = await database();
  const [session, account] = await Promise.all([
    db.collection<Session>("admin_sessions").findOne({ _id: digest(token), expiresAt: { $gt: new Date() } }),
    adminAccount(db),
  ]);
  if (!session) return null;
  return account?.version === session.credentials && account.username === session.username ? session : null;
}

export async function requireAdmin() {
  const session = await adminSession();
  if (!session) redirect("/admin/login");
  return session;
}

async function recordAttempt(db: Db, scope?: string) {
  const requestHeaders = await headers();
  const clientAddress = requestHeaders.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  const windowMs = 15 * 60 * 1000;
  const windowStart = Math.floor(Date.now() / windowMs) * windowMs;
  const attempts = db.collection<LoginAttempts>("admin_login_attempts");
  let indexes = authIndexes.get(db);
  if (!indexes) {
    indexes = Promise.all([
      attempts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("admin_sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]);
    authIndexes.set(db, indexes);
    indexes.catch(() => authIndexes.delete(db));
  }
  await indexes;
  const key = digest((scope ? scope + ":" : "") + clientAddress + ":" + windowStart);
  const entry = await attempts.findOneAndUpdate(
    { _id: key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowStart + windowMs) } },
    { upsert: true, returnDocument: "after" },
  );
  if (!entry || entry.count > 10) return null;
  return { attempts, key };
}

export async function signIn(username: string, password: string) {
  if (!authAvailable() || username.length > 254 || password.length > 512) return false;
  const db = await database();
  const attempt = await recordAttempt(db);
  if (!attempt) return false;
  const account = await adminAccount(db);
  if (!account || !await verifyPassword(account, password) || account.username !== username) return false;
  const sessions = db.collection<Session>("admin_sessions");
  const jar = await cookies();
  const previous = jar.get(cookieName)?.value;
  if (previous) await sessions.deleteOne({ _id: digest(previous) });
  const token = randomBytes(32).toString("hex");
  await sessions.insertOne({ _id: digest(token), username, credentials: account.version, expiresAt: new Date(Date.now() + lifetime * 1000) });
  await attempt.attempts.deleteOne({ _id: attempt.key });
  jar.set(cookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admin", maxAge: lifetime });
  return true;
}

export async function changeAdminCredentials(session: Session, username: string, currentPassword: string, newPassword: string) {
  const db = await database();
  const account = await adminAccount(db);
  if (!account || account.version !== session.credentials) return "stale";
  if (!await recordAttempt(db, "credentials:" + account.version)) return "limited";
  if (!await verifyPassword(account, currentPassword)) return "current-password";

  const replacementPassword = newPassword || currentPassword;
  if (username === account.username && replacementPassword === currentPassword) return "unchanged";
  const salt = randomBytes(16).toString("hex");
  const passwordHash = (await hashPassword(replacementPassword, salt)).toString("hex");
  const revision = randomBytes(32).toString("hex");

  try {
    const result = await accounts(db).updateOne(
      { _id: accountId, revision: account.stored?.revision ?? { $exists: false } },
      { $set: { username, salt, passwordHash, revision } },
      { upsert: !account.stored },
    );
    if (!result.modifiedCount && !result.upsertedCount) return "stale";
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return "stale";
    throw error;
  }

  (await cookies()).set(cookieName, "", { path: "/admin", maxAge: 0 });
  return "saved";
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token && databaseConfigured()) {
    await (await database()).collection<Session>("admin_sessions").deleteOne({ _id: digest(token) });
  }
  jar.set(cookieName, "", { path: "/admin", maxAge: 0 });
}
