import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createServer, type AddressInfo } from "node:net";
import { Pool } from "pg";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    testDatabaseUrl: string;
  }
}

/**
 * Menyiapkan database tes sekali sebelum semua tes.
 * - TEST_DATABASE_URL diisi (CI): PostgreSQL asli.
 * - Tidak diisi (komputer pengembang): PGlite di memori, terpisah dari database pengembangan,
 *   sehingga tes tidak pernah menghapus data `npm run dev`.
 */
export default async function setup(project: TestProject) {
  let url = process.env.TEST_DATABASE_URL;
  let berhenti = async () => {};

  if (!url) {
    const port = await portKosong();
    const db = await PGlite.create();
    const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 10 });
    await server.start();
    url = `postgres://postgres:postgres@127.0.0.1:${port}/postgres`;
    berhenti = async () => {
      await server.stop();
      await db.close();
    };
  }

  const pool = new Pool({ connectionString: url });
  try {
    await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  } catch (e) {
    throw new Error(`Database tes tidak bisa dihubungi (${url}).`, { cause: e });
  } finally {
    await pool.end();
  }

  project.provide("testDatabaseUrl", url);
  return berhenti;
}

/** Meminjam port acak yang sedang kosong dari sistem operasi. */
function portKosong() {
  return new Promise<number>((resolve, reject) => {
    const srv = createServer();
    srv.once("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address() as AddressInfo;
      srv.close(() => resolve(port));
    });
  });
}
