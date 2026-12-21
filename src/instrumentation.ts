// Dijalankan Next.js sekali saat server mulai.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "development") return;

  const url = process.env.DATABASE_URL;
  if (!url) {
    console.warn("\n[Kreaitif] DATABASE_URL belum diatur di .env.local. Lihat .env.example.\n");
    return;
  }

  // Cek sekali apakah database bisa dihubungi, supaya galat login tidak membingungkan.
  const { Client } = await import("pg");
  const client = new Client({ connectionString: url, connectionTimeoutMillis: 2000 });
  try {
    await client.connect();
  } catch {
    console.warn(
      "\n[Kreaitif] Database tidak bisa dihubungi, jadi login belum akan berfungsi.\n" +
        "  Tanpa Docker : buka terminal lain, jalankan `npm run db:lite`, biarkan tetap terbuka.\n" +
        "  Dengan Docker: jalankan `npm run db:up` lalu `npm run db:migrate`.\n",
    );
  } finally {
    await client.end().catch(() => {});
  }
}
