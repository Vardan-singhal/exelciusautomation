import "server-only";
import { MongoClient } from "mongodb";
import { connection } from "next/server";
import { configureMongoDns } from "./mongodb-dns.mjs";

let client: Promise<MongoClient> | undefined;

export function databaseConfigured() {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export async function database() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error("MongoDB is not configured");
  if (!client) {
    configureMongoDns();
    const pending = new MongoClient(uri, { serverSelectionTimeoutMS: 2500 }).connect();
    client = pending;
    pending.catch(() => { if (client === pending) client = undefined; });
  }
  return (await client).db(process.env.MONGODB_DB || "exelcius_automation");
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
