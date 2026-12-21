import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createDb } from "@/db";
import { session, user, verification } from "@/db/schema";
import { createAuth } from "./auth";

const BASE = "http://localhost:3000";
const db = createDb(
  process.env.TEST_DATABASE_URL ?? "postgres://kreaitif:kreaitif@localhost:5432/kreaitif_test",
);

let kotakMasuk: { email: string; url: string }[] = [];
const auth = createAuth({
  db,
  baseURL: BASE,
  secret: "rahasia-khusus-tes-yang-cukup-panjang-32",
  diNextJs: false,
  kirimTautan: async (surat) => {
    kotakMasuk.push(surat);
  },
});

beforeEach(async () => {
  kotakMasuk = [];
  await db.delete(verification);
  await db.delete(user); // sesi dan akun ikut terhapus (cascade)
});

afterAll(() => db.pool.end());

async function mintaTautan(email: string) {
  await auth.api.signInMagicLink({
    body: { email, callbackURL: "/ide", errorCallbackURL: "/masuk?galat=tautan" },
    headers: new Headers(),
  });
  const surat = kotakMasuk.at(-1);
  expect(surat?.email).toBe(email);
  return surat!.url;
}

/** Membuka tautan masuk seperti browser, lalu mengembalikan cookie sesi (kalau ada). */
async function bukaTautan(url: string) {
  const res = await auth.handler(new Request(url));
  const cookie = res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .filter((c) => c.includes("session_token"))
    .join("; ");
  return { res, cookie };
}

describe("login dengan tautan email", () => {
  it("membuat Pengguna baru dan sesi yang tersimpan di database", async () => {
    const url = await mintaTautan("guru@sekolah.sch.id");
    const { res, cookie } = await bukaTautan(url);

    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(`${BASE}/ide`);
    expect(cookie).not.toBe("");

    const sesi = await auth.api.getSession({ headers: new Headers({ cookie }) });
    expect(sesi?.user.email).toBe("guru@sekolah.sch.id");
    expect(sesi?.user.emailVerified).toBe(true);

    const baris = await db.select().from(session).where(eq(session.userId, sesi!.user.id));
    expect(baris).toHaveLength(1);
  });

  it("menolak tautan yang sudah pernah dipakai", async () => {
    const url = await mintaTautan("guru@sekolah.sch.id");
    await bukaTautan(url);

    const kedua = await bukaTautan(url);
    expect(kedua.cookie).toBe("");
    expect(kedua.res.headers.get("location")).toContain("/masuk?galat=tautan");
  });

  it("memakai akun yang sama saat Pengguna masuk lagi", async () => {
    await bukaTautan(await mintaTautan("guru@sekolah.sch.id"));
    await bukaTautan(await mintaTautan("guru@sekolah.sch.id"));

    const semua = await db.select().from(user);
    expect(semua).toHaveLength(1);
  });
});

describe("keluar", () => {
  it("menghapus sesi sehingga cookie lama tidak berlaku lagi", async () => {
    const { cookie } = await bukaTautan(await mintaTautan("guru@sekolah.sch.id"));
    const headers = new Headers({ cookie });

    await auth.api.signOut({ headers });

    expect(await auth.api.getSession({ headers })).toBeNull();
    expect(await db.select().from(session)).toHaveLength(0);
  });
});
