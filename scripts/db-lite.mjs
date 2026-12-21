// PostgreSQL ringan (PGlite) untuk pengembangan tanpa Docker.
//   npm run db:lite
// Data tersimpan di folder .pglite/ (tidak ikut di-commit). Biarkan terminal ini terbuka
// selama `npm run dev` berjalan; tekan Ctrl+C untuk berhenti.
// Produksi dan CI memakai PostgreSQL asli; ini hanya pengganti Docker di komputer pengembang.
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const PORT = 5432;

const db = await PGlite.create("./.pglite");
await migrate(drizzle(db), { migrationsFolder: "./drizzle" });

const server = new PGLiteSocketServer({ db, port: PORT, host: "127.0.0.1", maxConnections: 10 });

try {
  await server.start();
} catch (e) {
  if (e?.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} sudah dipakai. Mungkin db:lite atau PostgreSQL lain sudah jalan; kalau begitu, tidak perlu dijalankan lagi.`,
    );
    process.exit(1);
  }
  throw e;
}

console.log(`Database siap di port ${PORT} (data di .pglite/). Tekan Ctrl+C untuk berhenti.`);

async function berhenti() {
  await server.stop();
  await db.close();
  process.exit(0);
}
process.on("SIGINT", berhenti);
process.on("SIGTERM", berhenti);
