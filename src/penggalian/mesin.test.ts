import { MockLanguageModelV4 } from "ai/test";
import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, inject, it } from "vitest";
import { createDb } from "@/db";
import { hasilTahap, pemakaian, sesiPenggalian, user } from "@/db/schema";
import { bulanKuota } from "./kuota";
import { buatMesinPenggalian, GalatIsian, GalatKuota } from "./mesin";
import { buatPortModel, GalatModel } from "./port-model";

const db = createDb(inject("testDatabaseUrl"));
afterAll(() => db.pool.end());

const IDE = "Kuis pecahan untuk siswa kelas 5 dengan nilai yang langsung muncul.";
const USER_ID = "guru-1";

beforeEach(async () => {
  kuotaUji = { ...KUOTA_BAWAAN };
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
    kuota: kuotaUji,
  });
  return { mesin, panggilan };
}

/** Kuota yang dipakai tes; tes Penjaga Kuota mengubahnya lalu mengembalikannya. */
const KUOTA_BAWAAN = {
  batasBulanan: 1,
  biayaAwalBlueprint: 0.1,
  minimalData: 2,
  sekarang: () => new Date(),
};
let kuotaUji = { ...KUOTA_BAWAAN };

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

/** Jawab semua pertanyaan Putaran dengan rekomendasinya. */
const rekomendasi = (putaran: { keputusan: { id: string; rekomendasi: string }[] }) =>
  putaran.keputusan.map((k) => ({ keputusanId: k.id, jawaban: k.rekomendasi }));

const tanpaPerubahan = { keputusan: [], hapus: [] };

describe("kirimJawaban", () => {
  it("Keputusan yang prasyaratnya belum terjawab baru muncul setelah prasyaratnya dijawab", async () => {
    const { mesin } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c", ["a"]), keputusan("d", ["c"])] },
      tanpaPerubahan,
      tanpaPerubahan,
    );
    const { sesiId, putaran } = await mulai(mesin);
    expect(putaran.keputusan.map((k) => k.id)).toEqual(["a", "b"]);

    const kedua = await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });
    expect(kedua.selesai).toBe(false);
    expect(kedua.putaran.nomor).toBe(2);
    expect(kedua.putaran.keputusan.map((k) => k.id)).toEqual(["c"]);

    const ketiga = await mesin.kirimJawaban({
      userId: USER_ID,
      sesiId,
      jawaban: rekomendasi(kedua.putaran),
    });
    expect(ketiga.putaran.nomor).toBe(3);
    expect(ketiga.putaran.keputusan.map((k) => k.id)).toEqual(["d"]);
  });

  it("mencatat jawaban, termasuk teks bebas, beserta nomor Putarannya", async () => {
    const { mesin } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
      tanpaPerubahan,
    );
    const { sesiId } = await mulai(mesin);

    await mesin.kirimJawaban({
      userId: USER_ID,
      sesiId,
      jawaban: [
        { keputusanId: "a", jawaban: "Ya" },
        { keputusanId: "b", jawaban: "  Hanya guru kelas 5 saja  " },
        { keputusanId: "c", jawaban: "Tidak" },
      ],
    });

    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.sesi.pohon.keputusan).toMatchObject([
      { id: "a", status: "terjawab", jawaban: "Ya", putaran: 1 },
      { id: "b", status: "terjawab", jawaban: "Hanya guru kelas 5 saja", putaran: 1 },
      { id: "c", status: "terjawab", jawaban: "Tidak", putaran: 1 },
    ]);
  });

  it("Keputusan baru dari AI masuk ke Putaran berikutnya dan Pemakaiannya dicatat", async () => {
    const { mesin, panggilan } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
      { keputusan: [keputusan("e", ["a"]), keputusan("f")], hapus: [] },
    );
    const { sesiId, putaran } = await mulai(mesin);

    const kedua = await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });

    expect(kedua.putaran.keputusan.map((k) => k.id)).toEqual(["e", "f"]);
    // Prompt lanjutan membawa jawaban Pengguna supaya pertanyaan berikutnya menyesuaikan.
    expect(panggilan[1]).toContain("Pertanyaan a?");
    expect(await db.select().from(pemakaian).where(eq(pemakaian.sesiId, sesiId))).toHaveLength(2);
  });

  it("AI boleh menghapus atau merevisi Keputusan yang masih terbuka", async () => {
    const revisi = { ...keputusan("c", []), pertanyaan: "Pertanyaan c yang sudah disesuaikan?" };
    const { mesin } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c", ["a"]), keputusan("d", ["a"])] },
      { keputusan: [revisi], hapus: ["d"] },
    );
    const { sesiId, putaran } = await mulai(mesin);

    const kedua = await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });

    expect(kedua.putaran.keputusan).toHaveLength(1);
    expect(kedua.putaran.keputusan[0]).toMatchObject({
      id: "c",
      pertanyaan: "Pertanyaan c yang sudah disesuaikan?",
      status: "terbuka",
    });
  });

  it("menolak perubahan AI pada Keputusan yang sudah terjawab", async () => {
    const ubahA = { keputusan: [{ ...keputusan("a"), pertanyaan: "Diganti?" }], hapus: [] };
    const { mesin, panggilan } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
      ubahA,
      { keputusan: [], hapus: ["b"] },
    );
    const { sesiId, putaran } = await mulai(mesin);

    await expect(
      mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) }),
    ).rejects.toThrow(GalatModel);
    expect(panggilan[2]).toContain('\\"a\\" sudah terjawab');

    // Jawaban belum tersimpan, jadi Pengguna bisa mengirim ulang Putaran yang sama.
    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.putaran).toMatchObject({ nomor: 1 });
    expect(data?.putaran.keputusan.map((k) => k.id)).toEqual(["a", "b", "c"]);
  });

  it("perubahan yang ditolak diminta ulang sekali, lalu berhasil", async () => {
    const { mesin, panggilan } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c"), keputusan("d", ["a"])] },
      { keputusan: [{ ...keputusan("b"), judul: "Ganti" }], hapus: [] },
      tanpaPerubahan,
    );
    const { sesiId, putaran } = await mulai(mesin);

    const kedua = await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });

    expect(panggilan).toHaveLength(3);
    expect(kedua.putaran.keputusan.map((k) => k.id)).toEqual(["d"]);
  });

  it("menyatakan Pohon Keputusan selesai ketika tidak ada Keputusan terbuka", async () => {
    const { mesin } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
      tanpaPerubahan,
    );
    const { sesiId, putaran } = await mulai(mesin);

    const hasil = await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });

    expect(hasil.selesai).toBe(true);
    expect(hasil.putaran.keputusan).toEqual([]);
  });

  it("menolak jawaban yang tidak lengkap, kosong, atau bukan untuk Putaran ini tanpa memanggil AI", async () => {
    const { mesin, panggilan } = modelPalsu({
      keputusan: [keputusan("a"), keputusan("b"), keputusan("c", ["a"])],
    });
    const { sesiId } = await mulai(mesin);
    const kirim = (jawaban: { keputusanId: string; jawaban: string }[]) =>
      mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban });

    await expect(kirim([{ keputusanId: "a", jawaban: "Ya" }])).rejects.toThrow(GalatIsian);
    await expect(
      kirim([
        { keputusanId: "a", jawaban: "Ya" },
        { keputusanId: "b", jawaban: "   " },
      ]),
    ).rejects.toThrow(GalatIsian);
    await expect(
      kirim([
        { keputusanId: "a", jawaban: "Ya" },
        { keputusanId: "b", jawaban: "Ya" },
        { keputusanId: "c", jawaban: "Ya" },
      ]),
    ).rejects.toThrow(GalatIsian);
    expect(panggilan).toHaveLength(1);
  });

  it("Pengguna lain tidak bisa menjawab sesi orang lain", async () => {
    const { mesin } = modelPalsu({ keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] });
    const { sesiId, putaran } = await mulai(mesin);

    await expect(
      mesin.kirimJawaban({ userId: "orang-lain", sesiId, jawaban: rekomendasi(putaran) }),
    ).rejects.toThrow(GalatIsian);
  });
});

describe("progres", () => {
  it("menghitung Keputusan terjawab dan perkiraan sisa Putaran", async () => {
    const { mesin } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c", ["a"]), keputusan("d", ["c"])] },
      tanpaPerubahan,
    );
    const { sesiId, putaran } = await mulai(mesin);

    expect((await mesin.ambilSesi({ userId: USER_ID, sesiId }))?.progres).toMatchObject({
      terjawab: 0,
      total: 4,
      sisaPutaran: 3,
    });

    await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });

    expect((await mesin.ambilSesi({ userId: USER_ID, sesiId }))?.progres).toMatchObject({
      terjawab: 2,
      total: 4,
      sisaPutaran: 2,
    });
  });
});

describe("tutupPenggalian", () => {
  it("hanya berhasil setelah semua Keputusan terjawab, lalu sesi pindah ke tahap glossary", async () => {
    const { mesin } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c", ["a"])] },
      tanpaPerubahan,
      tanpaPerubahan,
    );
    const { sesiId, putaran } = await mulai(mesin);

    await expect(mesin.tutupPenggalian({ userId: USER_ID, sesiId })).rejects.toThrow(GalatIsian);

    const kedua = await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });
    await expect(mesin.tutupPenggalian({ userId: USER_ID, sesiId })).rejects.toThrow(GalatIsian);

    await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(kedua.putaran) });
    await mesin.tutupPenggalian({ userId: USER_ID, sesiId });

    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.sesi.status).toBe("glossary");
  });

  it("setelah ditutup, sesi tidak menerima jawaban lagi dan tidak bisa ditutup dua kali", async () => {
    const { mesin } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
      tanpaPerubahan,
    );
    const { sesiId, putaran } = await mulai(mesin);
    await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });
    await mesin.tutupPenggalian({ userId: USER_ID, sesiId });

    await expect(mesin.tutupPenggalian({ userId: USER_ID, sesiId })).rejects.toThrow(GalatIsian);
    await expect(
      mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) }),
    ).rejects.toThrow(GalatIsian);
  });
});

describe("batas Putaran", () => {
  it("setelah Putaran ke-6 tidak ada Putaran baru dan sisa Keputusan berstatus otomatis", async () => {
    // AI terus menambah Keputusan, jadi tanpa batas sesi tidak akan pernah selesai.
    const tambahan = [1, 2, 3, 4].map((i) => ({
      keputusan: [keputusan(`r${i}`), keputusan(`s${i}`, [`r${i}`])],
      hapus: [],
    }));
    const { mesin, panggilan } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
      ...tambahan,
      { keputusan: [keputusan("r5"), keputusan("s5", ["r5"]), keputusan("t5", ["s5"])], hapus: [] },
    );
    const { sesiId } = await mulai(mesin);

    let hasil: Awaited<ReturnType<typeof mesin.kirimJawaban>> | undefined;
    for (let nomor = 1; nomor <= 6; nomor++) {
      const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
      expect(data?.putaran.nomor).toBe(nomor);
      expect(data?.progres.putaranTerakhir).toBe(nomor === 6);
      hasil = await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(data!.putaran) });
    }

    expect(hasil).toEqual({ selesai: true, putaran: { nomor: 6, keputusan: [] } });
    // Satu panggilan untuk Putaran pertama dan satu setelah Putaran 1-5; Putaran 6 tanpa AI.
    expect(panggilan).toHaveLength(6);

    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.putaran.keputusan).toEqual([]);
    const otomatis = data!.sesi.pohon.keputusan.filter((k) => k.status === "otomatis");
    expect(otomatis.map((k) => k.id)).toEqual(["s5", "t5"]);
    expect(otomatis.every((k) => k.jawaban === k.rekomendasi && k.putaran === 6)).toBe(true);
    expect(data!.sesi.pohon.keputusan.some((k) => k.status === "terbuka")).toBe(false);

    // Sesi dengan Keputusan otomatis tetap bisa ditutup.
    await mesin.tutupPenggalian({ userId: USER_ID, sesiId });
  });

  it("perkiraan sisa Putaran tidak melewati batas", async () => {
    const rantai = Array.from({ length: 7 }, (_, i) => keputusan(`k${i}`, i === 0 ? [] : [`k${i - 1}`]));
    const { mesin } = modelPalsu({ keputusan: [...rantai, keputusan("x")] }) // rantai 7 Putaran, batas 6;
    const { sesiId } = await mulai(mesin);

    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.progres.sisaPutaran).toBe(6);
  });
});

describe("ubahJawaban", () => {
  /** Sesi dengan rantai a → b → c dan d yang berdiri sendiri, semuanya sudah dijawab. */
  async function sesiTerjawab() {
    const { mesin, panggilan } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b", ["a"]), keputusan("c", ["b"]), keputusan("d")] },
      tanpaPerubahan,
    );
    const { sesiId } = await mulai(mesin);
    for (let i = 0; i < 3; i++) {
      const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
      await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(data!.putaran) });
    }
    return { mesin, panggilan, sesiId };
  }

  it("mengubah jawaban A membuka kembali B dan C, tetapi tidak menyentuh D", async () => {
    const { mesin, panggilan, sesiId } = await sesiTerjawab();
    const sebelum = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(sebelum?.putaran.keputusan).toEqual([]);
    const jumlahPanggilan = panggilan.length;

    const { dibuka } = await mesin.ubahJawaban({
      userId: USER_ID,
      sesiId,
      keputusanId: "a",
      jawaban: "Tidak",
    });

    expect(dibuka).toEqual(["b", "c"]);
    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.sesi.pohon.keputusan).toMatchObject([
      { id: "a", status: "terjawab", jawaban: "Tidak", putaran: 1 },
      { id: "b", status: "terbuka", jawaban: null, putaran: null },
      { id: "c", status: "terbuka", jawaban: null, putaran: null },
      { id: "d", status: "terjawab", jawaban: "Ya", putaran: 1 },
    ]);
    // B muncul lagi di Putaran yang sama; nomor Putaran tidak bertambah dan AI tidak dipanggil.
    expect(data?.putaran).toMatchObject({ nomor: sebelum?.putaran.nomor });
    expect(data?.putaran.keputusan.map((k) => k.id)).toEqual(["b"]);
    expect(panggilan).toHaveLength(jumlahPanggilan);
  });

  it("jawaban yang diisi otomatis bisa diubah menjadi jawaban Pengguna", async () => {
    // Putaran 1-5 masing-masing menambah satu Keputusan; z baru bisa ditanyakan setelah
    // Putaran ke-6, jadi terisi otomatis.
    const tambahan = [1, 2, 3, 4].map((i) => ({ keputusan: [keputusan(`r${i}`)], hapus: [] }));
    const { mesin } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
      ...tambahan,
      { keputusan: [keputusan("r5"), keputusan("z", ["r5"])], hapus: [] },
    );
    const { sesiId } = await mulai(mesin);
    for (let i = 0; i < 6; i++) {
      const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
      await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(data!.putaran) });
    }
    const sebelum = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(sebelum?.sesi.pohon.keputusan.find((k) => k.id === "z")?.status).toBe("otomatis");

    await mesin.ubahJawaban({ userId: USER_ID, sesiId, keputusanId: "z", jawaban: "Tidak" });

    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.sesi.pohon.keputusan.find((k) => k.id === "z")).toMatchObject({
      status: "terjawab",
      jawaban: "Tidak",
    });
  });

  it("menolak Keputusan yang belum dijawab, jawaban kosong, dan sesi yang sudah ditutup", async () => {
    const { mesin, sesiId } = await sesiTerjawab();
    const ubah = (keputusanId: string, jawaban: string) =>
      mesin.ubahJawaban({ userId: USER_ID, sesiId, keputusanId, jawaban });

    await expect(ubah("a", "   ")).rejects.toThrow(GalatIsian);
    await expect(ubah("tidak-ada", "Ya")).rejects.toThrow(GalatIsian);
    await ubah("a", "Tidak");
    await expect(ubah("b", "Ya")).rejects.toThrow("belum dijawab");

    await ubah("a", "Ya");
    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.putaran.keputusan.map((k) => k.id)).toEqual(["b"]);
  });

  it("jawaban yang diubah selama AI menyusun Putaran berikutnya tidak ditimpa", async () => {
    let sesiId = "";
    let panggilan = 0;
    const model = new MockLanguageModelV4({
      doGenerate: async () => {
        panggilan++;
        if (panggilan === 3) {
          // Tab lain mengubah jawaban "a" saat AI sedang menyusun Putaran ke-3.
          await mesin.ubahJawaban({ userId: USER_ID, sesiId, keputusanId: "a", jawaban: "Tidak" });
        }
        const isi =
          panggilan === 1
            ? { keputusan: [keputusan("a"), keputusan("b"), keputusan("c", ["a"]), keputusan("d", ["c"])] }
            : tanpaPerubahan;
        return {
          content: [{ type: "text", text: JSON.stringify(isi) }],
          finishReason: { unified: "stop", raw: undefined },
          usage: {
            inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
            outputTokens: { total: 1, text: 1, reasoning: undefined },
          },
          warnings: [],
        };
      },
    });
    const mesin = buatMesinPenggalian({ db, model: buatPortModel(() => ({ model, nama: "model-palsu" })) });
    ({ sesiId } = await mulai(mesin));
    const p1 = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(p1!.putaran) });
    const p2 = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(p2?.putaran.keputusan.map((k) => k.id)).toEqual(["c"]);

    await expect(
      mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(p2!.putaran) }),
    ).rejects.toThrow("di jendela lain");

    // Perubahan dari tab lain tetap utuh: a = "Tidak" dan c ditanyakan ulang di Putaran 2.
    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.sesi.pohon.keputusan.find((k) => k.id === "a")?.jawaban).toBe("Tidak");
    expect(data?.putaran).toMatchObject({ nomor: 2 });
    expect(data?.putaran.keputusan.map((k) => k.id)).toEqual(["c"]);
    expect(data?.putaran.keputusan[0]).toMatchObject({ status: "terbuka", jawaban: null });
  });
});

describe("daftar dan hapus sesi", () => {
  const ORANG_LAIN = "guru-2";
  const tigaKeputusan = { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] };

  beforeEach(async () => {
    await db.insert(user).values({ id: ORANG_LAIN, name: "Pak Guru", email: "pak@sekolah.test" });
  });

  it("daftar hanya berisi sesi milik Pengguna, yang terakhir diubah lebih dulu", async () => {
    // Tiga sesi baru, lalu satu jawaban: model tiruan menjawab sesuai urutan panggilan.
    const { mesin } = modelPalsu(tigaKeputusan, tigaKeputusan, tigaKeputusan, tanpaPerubahan);
    const lama = await mulai(mesin);
    const baru = await mulai(mesin);
    await mesin.mulaiSesi({ userId: ORANG_LAIN, ide: IDE, mode: "awam", targetEksekusi: "lovable" });
    // Menjawab sesi lama membuatnya menjadi yang terakhir diubah.
    await mesin.kirimJawaban({ userId: USER_ID, sesiId: lama.sesiId, jawaban: rekomendasi(lama.putaran) });

    const daftar = await mesin.daftarSesi({ userId: USER_ID });
    expect(daftar.map((s) => s.id)).toEqual([lama.sesiId, baru.sesiId]);
    expect(daftar[0]).toMatchObject({ status: "penggalian", putaranTerakhir: 1, ide: IDE });
  });

  it("menghapus sesi menghapus Pohon Keputusan, tetapi Pemakaian tetap ada tanpa tautan ke sesi", async () => {
    const { mesin } = modelPalsu(tigaKeputusan, tanpaPerubahan);
    const { sesiId, putaran } = await mulai(mesin);
    await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });

    await mesin.hapusSesi({ userId: USER_ID, sesiId });

    expect(await db.select().from(sesiPenggalian)).toHaveLength(0);
    expect(await mesin.ambilSesi({ userId: USER_ID, sesiId })).toBeNull();
    const catatan = await db.select().from(pemakaian);
    expect(catatan).toHaveLength(2);
    expect(catatan.every((p) => p.sesiId === null && p.userId === USER_ID)).toBe(true);
    await expect(mesin.hapusSesi({ userId: USER_ID, sesiId })).rejects.toThrow(GalatIsian);
  });

  it("Pengguna lain tidak bisa membuka atau menghapus sesi orang lain", async () => {
    const { mesin } = modelPalsu(tigaKeputusan);
    const { sesiId } = await mulai(mesin);

    expect(await mesin.ambilSesi({ userId: ORANG_LAIN, sesiId })).toBeNull();
    expect(await mesin.daftarSesi({ userId: ORANG_LAIN })).toEqual([]);
    await expect(mesin.hapusSesi({ userId: ORANG_LAIN, sesiId })).rejects.toThrow(GalatIsian);
    expect(await mesin.ambilSesi({ userId: USER_ID, sesiId })).not.toBeNull();
  });
});

describe("tahap sampai Blueprint", () => {
  const dokumen = (judul: string) => ({ isi: `# ${judul}\n\n${"Isi yang cukup panjang untuk dokumen ini. ".repeat(8)}` });
  const tiketContoh = (judul: string) => ({
    judul,
    tujuan: `Setelah ini Anda bisa mencoba ${judul}.`,
    perintah: `Kerjakan ${judul} dengan lengkap memakai istilah dari daftar istilah, tanpa merusak yang sudah ada.`,
    periksa: [`${judul} tampil di layar`],
  });

  /** Sesi yang Penggaliannya sudah ditutup. */
  async function sesiDitutup(...jawabanTahap: unknown[]) {
    const { mesin, panggilan } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
      tanpaPerubahan,
      ...jawabanTahap,
    );
    const { sesiId, putaran } = await mulai(mesin);
    await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });
    await mesin.tutupPenggalian({ userId: USER_ID, sesiId });
    return { mesin, panggilan, sesiId };
  }

  it("sesi yang ditutup melewati semua tahap sampai selesai, dan Blueprint memuat semua Tiket berurutan", async () => {
    const { mesin, panggilan, sesiId } = await sesiDitutup(
      dokumen("Daftar istilah"),
      dokumen("Rancangan aplikasi"),
      { tiket: [tiketContoh("Tampilan dasar"), tiketContoh("Mengerjakan kuis"), tiketContoh("Melihat nilai")] },
    );

    expect(await mesin.jalankanTahap({ userId: USER_ID, sesiId })).toEqual({ tahap: "glossary", status: "spec" });
    expect(await mesin.jalankanTahap({ userId: USER_ID, sesiId })).toEqual({ tahap: "spec", status: "tiket" });
    expect(await mesin.jalankanTahap({ userId: USER_ID, sesiId })).toEqual({ tahap: "tiket", status: "selesai" });

    // Tahap Spec membaca daftar istilah dan jawaban, tidak pernah transkrip Putaran.
    expect(panggilan[3]).toContain("Daftar istilah");
    expect(panggilan[3]).toContain("Jawaban: Ya");
    expect(panggilan[4]).toContain("Rancangan aplikasi");

    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.sesi.status).toBe("selesai");
    expect(data?.hasil.glossary?.isi).toContain("# Daftar istilah");
    expect(data?.hasil.tiket?.isi).toContain("## Langkah 3: Melihat nilai");

    const { teks, target } = await mesin.ambilBlueprint({ userId: USER_ID, sesiId });
    expect(target.id).toBe("claude");
    const posisi = ["Tampilan dasar", "Mengerjakan kuis", "Melihat nilai"].map((j) => teks.indexOf(`: ${j}`));
    expect(posisi.every((p) => p > 0)).toBe(true);
    expect(posisi).toEqual([...posisi].sort((a, b) => a - b));
    expect(teks).toContain("Langkah 1 dari 3");
    expect(teks).toContain(IDE);

    // Setiap tahap mencatat Pemakaian.
    const tahapTercatat = (await db.select().from(pemakaian).where(eq(pemakaian.sesiId, sesiId))).map((p) => p.tahap);
    expect(tahapTercatat).toEqual(expect.arrayContaining(["glossary", "spec", "tiket"]));
  });

  it("tahap tidak bisa dijalankan sebelum Penggalian ditutup atau setelah selesai, dan Blueprint belum bisa diambil", async () => {
    const { mesin, panggilan } = modelPalsu({ keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] });
    const { sesiId } = await mulai(mesin);
    const jumlah = panggilan.length;

    await expect(mesin.jalankanTahap({ userId: USER_ID, sesiId })).rejects.toThrow("belum ditutup");
    await expect(mesin.ambilBlueprint({ userId: USER_ID, sesiId })).rejects.toThrow(GalatIsian);
    expect(panggilan).toHaveLength(jumlah);
  });

  it("output tahap yang tidak valid gagal tanpa memajukan status", async () => {
    const { mesin, sesiId } = await sesiDitutup({ isi: "terlalu pendek" }, { isi: "masih pendek" });

    await expect(mesin.jalankanTahap({ userId: USER_ID, sesiId })).rejects.toThrow(GalatModel);
    const data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.sesi.status).toBe("glossary");
    expect(data?.hasil.glossary).toBeUndefined();
  });

  it("menghapus sesi juga menghapus Hasil Tahap", async () => {
    const { mesin, sesiId } = await sesiDitutup(dokumen("Daftar istilah"));
    await mesin.jalankanTahap({ userId: USER_ID, sesiId });
    expect(await db.select().from(hasilTahap)).toHaveLength(1);

    await mesin.hapusSesi({ userId: USER_ID, sesiId });
    expect(await db.select().from(hasilTahap)).toHaveLength(0);
  });

  it("Pengguna lain tidak bisa menjalankan tahap atau mengambil Blueprint orang lain", async () => {
    const { mesin, sesiId } = await sesiDitutup(dokumen("Daftar istilah"));
    await expect(mesin.jalankanTahap({ userId: "orang-lain", sesiId })).rejects.toThrow(GalatIsian);
    await expect(mesin.ambilBlueprint({ userId: "orang-lain", sesiId })).rejects.toThrow(GalatIsian);
  });
});

describe("koreksi dan ulang tahap", () => {
  const dokumen = (judul: string) => ({ isi: `# ${judul}\n\n${"Isi yang cukup panjang untuk dokumen ini. ".repeat(8)}` });
  const daftarTiket = (...judul: string[]) => ({
    tiket: judul.map((j) => ({
      judul: j,
      tujuan: `Setelah ini Anda bisa mencoba ${j}.`,
      perintah: `Kerjakan ${j} dengan lengkap memakai istilah dari daftar istilah, tanpa merusak yang sudah ada.`,
      periksa: [`${j} tampil`],
    })),
  });

  /** Sesi yang sudah melewati semua tahap; `lanjutan` = jawaban model untuk panggilan sesudahnya. */
  async function sesiSelesai(...lanjutan: unknown[]) {
    const { mesin, panggilan } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
      tanpaPerubahan,
      dokumen("Daftar istilah"),
      dokumen("Rancangan aplikasi"),
      daftarTiket("Tampilan dasar", "Fitur lama"),
      ...lanjutan,
    );
    const { sesiId, putaran } = await mulai(mesin);
    await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });
    await mesin.tutupPenggalian({ userId: USER_ID, sesiId });
    for (let i = 0; i < 3; i++) await mesin.jalankanTahap({ userId: USER_ID, sesiId });
    return { mesin, panggilan, sesiId };
  }

  it("koreksi Spec membuat Tiket usang dan Blueprint ditolak sampai tahap Tiket disusun ulang", async () => {
    const { mesin, panggilan, sesiId } = await sesiSelesai(daftarTiket("Tampilan dasar", "Fitur baru"));
    const spekBaru = "# Rancangan aplikasi\n\nHanya guru yang memakai aplikasi ini.";

    expect(
      await mesin.koreksiTahap({ userId: USER_ID, sesiId, tahap: "spec", isiBaru: spekBaru }),
    ).toEqual({ status: "tiket" });

    let data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.hasil.spec).toMatchObject({ isi: spekBaru, usang: false });
    expect(data?.hasil.tiket?.usang).toBe(true);
    expect(data?.hasil.glossary?.usang).toBe(false);
    await expect(mesin.ambilBlueprint({ userId: USER_ID, sesiId })).rejects.toThrow("disusun ulang");

    await mesin.jalankanTahap({ userId: USER_ID, sesiId });
    // Tahap Tiket yang disusun ulang membaca Spec hasil koreksi.
    expect(panggilan.at(-1)).toContain("Hanya guru yang memakai aplikasi ini.");
    data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.sesi.status).toBe("selesai");
    expect(data?.hasil.tiket?.usang).toBe(false);
    const { teks } = await mesin.ambilBlueprint({ userId: USER_ID, sesiId });
    expect(teks).toContain("Fitur baru");
    expect(teks).not.toContain("Fitur lama");
  });

  it("ulangi Glossary membuat Spec dan Tiket usang, lalu keduanya disusun ulang berurutan", async () => {
    const { mesin, sesiId } = await sesiSelesai(
      dokumen("Daftar istilah versi dua"),
      dokumen("Rancangan aplikasi versi dua"),
      daftarTiket("Tampilan dasar", "Fitur kedua"),
    );

    expect(await mesin.ulangiTahap({ userId: USER_ID, sesiId, tahap: "glossary" })).toEqual({
      tahap: "glossary",
      status: "spec",
    });
    let data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.hasil.glossary?.isi).toContain("versi dua");
    expect([data?.hasil.spec?.usang, data?.hasil.tiket?.usang]).toEqual([true, true]);

    // Tiket belum bisa diulang selama Spec masih usang.
    await expect(mesin.ulangiTahap({ userId: USER_ID, sesiId, tahap: "tiket" })).rejects.toThrow(
      GalatIsian,
    );

    await mesin.jalankanTahap({ userId: USER_ID, sesiId });
    data = await mesin.ambilSesi({ userId: USER_ID, sesiId });
    expect(data?.sesi.status).toBe("tiket");
    expect([data?.hasil.spec?.usang, data?.hasil.tiket?.usang]).toEqual([false, true]);

    await mesin.jalankanTahap({ userId: USER_ID, sesiId });
    expect((await mesin.ambilBlueprint({ userId: USER_ID, sesiId })).teks).toContain("Fitur kedua");
  });

  it("menolak koreksi tahap Tiket, isi kosong, dan tahap yang belum disusun", async () => {
    const { mesin, sesiId } = await sesiSelesai();
    const koreksi = (tahap: "glossary" | "spec" | "tiket", isiBaru: string) =>
      mesin.koreksiTahap({ userId: USER_ID, sesiId, tahap, isiBaru });

    await expect(koreksi("tiket", "isi baru")).rejects.toThrow(GalatIsian);
    await expect(koreksi("spec", "   ")).rejects.toThrow(GalatIsian);

    // Setelah koreksi Glossary, Spec perlu disusun ulang dan belum bisa dikoreksi.
    await koreksi("glossary", "# Daftar istilah\n\n**Kuis**: latihan pecahan.");
    await expect(koreksi("spec", "isi baru")).rejects.toThrow("disusun ulang");
    await expect(mesin.koreksiTahap({ userId: "orang-lain", sesiId, tahap: "glossary", isiBaru: "x" })).rejects.toThrow(
      GalatIsian,
    );
  });
});

describe("Penjaga Kuota", () => {
  /** Pemakaian tiruan milik `userId` dengan biaya dan waktu tertentu. */
  const catatPemakaian = (biaya: number, createdAt: Date, userId = USER_ID, sesiId: string | null = null) =>
    db.insert(pemakaian).values({
      id: crypto.randomUUID(),
      userId,
      sesiId,
      tahap: "penggalian",
      model: "model-palsu",
      tokenMasuk: 1,
      tokenKeluar: 1,
      biaya,
      createdAt,
    });

  it("menolak Pengguna yang kuotanya habis sebelum Port Model dipanggil", async () => {
    kuotaUji.sekarang = () => new Date("2027-03-15T05:00:00Z");
    await catatPemakaian(1.2, new Date("2027-03-02T00:00:00Z"));
    const { mesin, panggilan } = modelPalsu({ keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] });

    const galat = await mulai(mesin).catch((e: unknown) => e);
    expect(galat).toBeInstanceOf(GalatKuota);
    expect((galat as Error).message).toContain("1 April 2027");
    expect(panggilan).toHaveLength(0);
    expect(await db.select().from(sesiPenggalian)).toHaveLength(0);
    expect(await mesin.sisaKuota({ userId: USER_ID })).toEqual({
      habis: true,
      perkiraanBlueprint: 0,
      isiUlang: "1 April 2027",
    });
  });

  it("menolak tahap berikutnya ketika kuota habis di tengah sesi, tanpa memajukan status", async () => {
    // Setiap panggilan model tiruan berbiaya 0.002.
    kuotaUji.batasBulanan = 0.005;
    const { mesin, panggilan } = modelPalsu(
      { keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] },
      tanpaPerubahan,
      { isi: "x".repeat(250) },
    );
    const { sesiId, putaran } = await mulai(mesin);
    await mesin.kirimJawaban({ userId: USER_ID, sesiId, jawaban: rekomendasi(putaran) });
    await mesin.tutupPenggalian({ userId: USER_ID, sesiId });
    await mesin.jalankanTahap({ userId: USER_ID, sesiId }); // terpakai 0.004 < 0.005: masih boleh

    await expect(mesin.jalankanTahap({ userId: USER_ID, sesiId })).rejects.toThrow(GalatKuota);
    expect(panggilan).toHaveLength(3);
    expect((await mesin.ambilSesi({ userId: USER_ID, sesiId }))?.sesi.status).toBe("spec");
  });

  it("tidak menghitung Pemakaian bulan lalu maupun milik Pengguna lain", async () => {
    // 1 Maret 2027 pukul 03.00 WIB masih bulan Maret, walau di UTC masih 28 Februari.
    kuotaUji.sekarang = () => new Date("2027-02-28T20:00:00Z");
    await catatPemakaian(5, new Date("2027-02-28T16:59:00Z")); // 23.59 WIB, 28 Februari
    await db.insert(user).values({ id: "guru-2", name: "Pak Guru", email: "pak@sekolah.test" });
    await catatPemakaian(5, new Date("2027-02-28T19:00:00Z"), "guru-2");
    await catatPemakaian(0.3, new Date("2027-02-28T17:00:00Z")); // 00.00 WIB, 1 Maret
    const { mesin, panggilan } = modelPalsu({ keputusan: [keputusan("a"), keputusan("b"), keputusan("c")] });

    await mulai(mesin);
    expect(panggilan).toHaveLength(1);
    // Sisa 0.7 - 0.002 dibagi nilai awal 0.1 per Blueprint.
    expect(await mesin.sisaKuota({ userId: USER_ID })).toEqual({
      habis: false,
      perkiraanBlueprint: 6,
      isiUlang: "1 April 2027",
    });
  });

  it("memakai rata-rata biaya Blueprint selesai setelah datanya cukup", async () => {
    const { mesin } = modelPalsu();
    for (const [i, biaya] of [0.2, 0.3].entries()) {
      const id = `selesai-${i}`;
      await db.insert(sesiPenggalian).values({
        id,
        userId: "guru-1",
        ide: IDE,
        mode: "awam",
        targetEksekusi: "claude",
        status: "selesai",
        pohon: { keputusan: [] },
      });
      await catatPemakaian(biaya, new Date("2026-01-01T00:00:00Z"), USER_ID, id);
    }
    // Rata-rata 0.25; sisa kuota 1 (Pemakaian di atas sudah bulan lalu).
    expect((await mesin.sisaKuota({ userId: USER_ID })).perkiraanBlueprint).toBe(4);
  });

  it("bulan kalender mengikuti WIB", () => {
    const { awal, isiUlang } = bulanKuota(new Date("2027-12-31T18:00:00Z"));
    expect(awal.toISOString()).toBe("2027-12-31T17:00:00.000Z");
    expect(isiUlang.toISOString()).toBe("2028-01-31T17:00:00.000Z");
  });
});
