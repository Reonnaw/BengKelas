import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForDb = globalThis as { db?: PrismaClient };

function createClient() {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
}

export const db = globalForDb.db ?? createClient();

// `next dev` memuat ulang modul ini. Tanpa ini, koneksi database terus bertambah.
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
