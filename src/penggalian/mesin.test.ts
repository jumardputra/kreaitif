import { MockLanguageModelV4 } from "ai/test";
import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, inject, it } from "vitest";
import { createDb } from "@/db";
import { pemakaian, sesiPenggalian, user } from "@/db/schema";
import { buatMesinPenggalian, GalatIsian } from "./mesin";
import { buatPortModel, GalatModel } from "./port-model";

const db = createDb(inject("testDatabaseUrl"));
afterAll(() => db.pool.end());

const IDE = "Kuis pecahan untuk siswa kelas 5 dengan nilai yang langsung muncul.";
const USER_ID = "guru-1";

beforeEach(async () => {
  await db.delete(pemakaian);
  await db.delete(user); // Sesi Penggalian ikut terhapus (cascade)
  await db.insert(user).values({ id: USER_ID, name: "Bu Guru", email: "guru@sekolah.test" });
});

function keputusan(id: string, prasyarat: string[] = []) {
  return {
    id,
    judul: `Judul ${id}`,
    pertanyaan: `Pertanyaan ${id}?`,
    alasan: "Karena memengaruhi aplikasinya.",
    opsi: [
      { label: "Ya", penjelasan: "Pilihan pertama." },
      { label: "Tidak", penjelasan: "Pilihan kedua." },
    ],
    rekomendasi: "Ya",
    prasyarat,
  };
}

/** Model tiruan yang menjawab dengan teks-teks ini secara berurutan. */
function modelPalsu(...jawaban: unknown[]) {
  const panggilan: string[] = [];
  const model = new MockLanguageModelV4({
    doGenerate: async ({ prompt }) => {
      panggilan.push(JSON.stringify(prompt));
      const isi = jawaban[Math.min(panggilan.length - 1, jawaban.length - 1)];
      return {
        content: [{ type: "text", text: typeof isi === "string" ? isi : JSON.stringify(isi) }],
        finishReason: { unified: "stop", raw: undefined },
        usage: {
          inputTokens: { total: 100, noCache: 100, cacheRead: undefined, cacheWrite: undefined },
          outputTokens: { total: 50, text: 50, reasoning: undefined },
        },
        providerMetadata: { openrouter: { usage: { cost: 0.002 } } },
        warnings: [],
      };
    },
  });
  const mesin = buatMesinPenggalian({
    db,
    model: buatPortModel(() => ({ model, nama: "model-palsu" })),
  });
  return { mesin, panggilan };
}

const mulai = (mesin: ReturnType<typeof modelPalsu>["mesin"]) =>
  mesin.mulaiSesi({ userId: USER_ID, ide: IDE, mode: "awam", targetEksekusi: "claude" });

describe("mulaiSesi", () => {
  it("Putaran pertama hanya berisi Keputusan terbuka tanpa prasyarat", async () => {
    const { mesin } = modelPalsu({
      keputusan: [
        keputusan("pengguna"),
        keputusan("isi-kuis"),
        keputusan("nilai", ["isi-kuis"]),
        keputusan("tampilan"),
      ],
    });

    const { sesiId, putaran } = await mulai(mesin);

    expect(putaran.nomor).toBe(1);
    expect(putaran.keputusan.map((k) => k.id)).toEqual(["pengguna", "isi-kuis", "tampilan"]);
    expect(putaran.keputusan.every((k) => k.status === "terbuka" && k.jawaban === null)).toBe(true);

    const disimpan = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(disimpan?.sesi.pohon.keputusan).toHaveLength(4);
    expect(disimpan?.sesi.mode).toBe("awam");
    expect(disimpan?.putaran.keputusan.map((k) => k.id)).toEqual(["pengguna", "isi-kuis", "tampilan"]);
  });

  it("mencatat Pemakaian setiap panggilan AI", async () => {
    const { mesin } = modelPalsu({
      keputusan: [keputusan("a"), keputusan("b"), keputusan("c")],
    });
    const { sesiId } = await mulai(mesin);

    const catatan = await db.select().from(pemakaian).where(eq(pemakaian.sesiId, sesiId));
    expect(catatan).toHaveLength(1);
    expect(catatan[0]).toMatchObject({
      userId: USER_ID,
      tahap: "penggalian",
      model: "model-palsu",
      tokenMasuk: 100,
      tokenKeluar: 50,
      biaya: 0.002,
    });
  });

  it("output tidak valid diminta ulang sekali, lalu berhasil", async () => {
    const { mesin, panggilan } = modelPalsu("ini bukan JSON", {
      keputusan: [keputusan("a"), keputusan("b"), keputusan("c")],
    });

    const { putaran } = await mulai(mesin);

    expect(panggilan).toHaveLength(2);
    expect(panggilan[1]).toContain("Jawaban sebelumnya ditolak");
    expect(putaran.keputusan).toHaveLength(3);
  });

  it("pohon yang melanggar aturan juga diminta ulang dengan alasannya", async () => {
    const { mesin, panggilan } = modelPalsu(
      { keputusan: [keputusan("a", ["b"]), keputusan("b", ["a"]), keputusan("c", ["x"])] },
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
    );

    await mulai(mesin);

    expect(panggilan).toHaveLength(2);
    expect(panggilan[1]).toContain('prasyarat \\"x\\" pada \\"c\\" tidak ada');
  });

  it("gagal dengan pesan jelas kalau tetap tidak valid, tanpa membuat sesi", async () => {
    const { mesin, panggilan } = modelPalsu("bukan JSON", "masih bukan JSON");

    await expect(mulai(mesin)).rejects.toThrow(GalatModel);
    expect(panggilan).toHaveLength(2);
    expect(await db.select().from(sesiPenggalian)).toHaveLength(0);
    // Panggilan yang gagal tetap dicatat, karena tetap dibayar.
    expect(await db.select().from(pemakaian)).toHaveLength(2);
  });

  it("menolak Ide yang terlalu pendek dan Target Eksekusi yang tidak dikenal tanpa memanggil AI", async () => {
    const { mesin, panggilan } = modelPalsu({ keputusan: [] });

    await expect(
      mesin.mulaiSesi({ userId: USER_ID, ide: "kuis", mode: "awam", targetEksekusi: "claude" }),
    ).rejects.toThrow(GalatIsian);
    await expect(
      mesin.mulaiSesi({ userId: USER_ID, ide: IDE, mode: "awam", targetEksekusi: "lainnya" }),
    ).rejects.toThrow(GalatIsian);
    expect(panggilan).toHaveLength(0);
  });

  it("Pengguna lain tidak bisa membuka sesi orang lain", async () => {
    const { mesin } = modelPalsu({ keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] });
    const { sesiId } = await mulai(mesin);

    expect(await mesin.ambilSesi({ userId: "orang-lain", sesiId })).toBeNull();
  });
});
