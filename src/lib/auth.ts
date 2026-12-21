import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins/magic-link";
import { getDb, type Db } from "@/db";
import * as schema from "@/db/schema";
import { kirimTautanMasuk } from "./email";

type KirimTautan = (data: { email: string; url: string }) => Promise<void>;

/**
 * Membuat instance login. Tes memakai fungsi ini dengan database tes dan
 * pengirim email palsu; aplikasi memakai `auth` di bawah.
 */
export function createAuth({
  db,
  kirimTautan,
  baseURL,
  secret,
  diNextJs = true,
}: {
  db: Db;
  kirimTautan: KirimTautan;
  baseURL: string;
  secret: string;
  /** false hanya untuk tes yang berjalan di luar request Next.js. */
  diNextJs?: boolean;
}) {
  const googleId = process.env.GOOGLE_CLIENT_ID;
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

  return betterAuth({
    baseURL,
    secret,
    telemetry: { enabled: false },
    database: drizzleAdapter(db, { provider: "pg", schema }),
    session: {
      // Pengguna tetap login 30 hari; masa berlaku diperpanjang kalau dipakai minimal sekali sehari.
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    socialProviders:
      googleId && googleSecret
        ? { google: { clientId: googleId, clientSecret: googleSecret, prompt: "select_account" } }
        : {},
    plugins: [
      magicLink({
        expiresIn: 60 * 15,
        sendMagicLink: async ({ email, url }) => kirimTautan({ email, url }),
      }),
      // Harus plugin terakhir: meneruskan cookie sesi dari server actions ke browser.
      ...(diNextJs ? [nextCookies()] : []),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as { auth?: Auth };

export function getAuth(): Auth {
  if (!globalForAuth.auth) {
    const secret = process.env.BETTER_AUTH_SECRET;
    if (!secret) throw new Error("BETTER_AUTH_SECRET belum diatur. Lihat .env.example.");
    globalForAuth.auth = createAuth({
      db: getDb(),
      kirimTautan: kirimTautanMasuk,
      baseURL: process.env.APP_URL ?? "http://localhost:3000",
      secret,
    });
  }
  return globalForAuth.auth;
}

export function googleTersedia() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
