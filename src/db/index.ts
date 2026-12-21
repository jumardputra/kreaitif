import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export function createDb(connectionString: string) {
  const pool = new Pool({ connectionString });
  return Object.assign(drizzle(pool, { schema }), { pool });
}

export type Db = ReturnType<typeof createDb>;

// Satu pool untuk seluruh proses server. Disimpan di globalThis supaya hot reload
// saat pengembangan tidak membuka koneksi baru setiap kali file berubah.
const globalForDb = globalThis as unknown as { db?: Db };

export function getDb(): Db {
  if (!globalForDb.db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL belum diatur. Lihat .env.example.");
    globalForDb.db = createDb(url);
  }
  return globalForDb.db;
}
