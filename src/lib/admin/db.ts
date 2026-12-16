import "server-only";
import { MongoClient, type Db } from "mongodb";
import { connection } from "next/server";
import { configureMongoDns } from "./mongodb-dns.mjs";

const runtime = globalThis as typeof globalThis & { exelciusDatabases?: Map<string, Promise<Db>> };
const connections = runtime.exelciusDatabases ??= new Map<string, Promise<Db>>();

export function databaseConfigured() {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export async function database(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error("MongoDB is not configured");
  const name = process.env.MONGODB_DB || "exelcius_automation";
  const key = JSON.stringify([uri, name]);
  let pending = connections.get(key);
  if (!pending) {
    configureMongoDns();
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2500 });
    pending = client.connect().then(() => client.db(name));
    connections.set(key, pending);
    pending.catch(() => {
      connections.delete(key);
      void client.close().catch(() => {});
    });
  }
  return pending;
}

export async function readPublicData<T>(load: () => Promise<T>, fallback: T): Promise<T> {
  if (!databaseConfigured()) return fallback;
  await connection();
  try {
    return await load();
  } catch {
    return fallback;
  }
}
