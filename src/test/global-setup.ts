import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

// Menjalankan migrasi ke database tes sekali sebelum semua tes.
export default async function setup() {
  const pool = new Pool({
    connectionString:
      process.env.TEST_DATABASE_URL ?? "postgres://kreaitif:kreaitif@localhost:5432/kreaitif_test",
  });
  try {
    await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  } catch (e) {
    throw new Error(
      "Database tes tidak bisa dihubungi. Jalankan `docker compose -f docker-compose.dev.yml up -d` dulu.",
      { cause: e },
    );
  } finally {
    await pool.end();
  }
}
