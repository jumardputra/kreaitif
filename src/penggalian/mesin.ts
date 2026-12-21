// Mesin Penggalian: satu-satunya tempat logika Sesi Penggalian.
// Antarmuka ini juga seam utama tes (lihat spec M0–M1).
import { and, desc, eq, gte, inArray, sql, sum } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db";
import { hasilTahap, pemakaian, sesiPenggalian } from "@/db/schema";
import { rakitBlueprint } from "./blueprint";
import { promptSistemTahap, promptTahap, type BahanTahap } from "./prompt-tahap";
import {
  skemaDaftarTiket,
  skemaDokumen,
  LABEL_TAHAP,
  posisiStatus,
  TAHAP_BISA_DIKOREKSI,
  tahapBerikutnya,
  tahapSesudah,
  tiketKeMarkdown,
  URUTAN_TAHAP,
  type NamaTahap,
  type TiketBlueprint,
} from "./tahap";
import {
  catatJawaban,
  gantiJawaban,
  isiOtomatis,
  perkiraanSisaPutaran,
  periksaUsulan,
  putaranBerikutnya,
  skemaKeputusanBaru,
  skemaPerubahan,
  tambahKeputusan,
  terapkanPerubahan,
  type Keputusan,
  type PohonKeputusan,
} from "./pohon";
import { bulanKuota, formatTanggal, kuotaDariEnv, type KonfigurasiKuota } from "./kuota";
import {
  GalatModel,
  type CatatanPemakaian,
  type PermintaanModel,
  type PortModel,
} from "./port-model";
import { promptPutaranLanjutan, promptPutaranPertama, promptSistemPenggalianAwam } from "./prompt";
import { BATAS_PUTARAN, PANJANG_HASIL_MAKS, PANJANG_IDE, PANJANG_JAWABAN_MAKS } from "./batas";
import { cariTarget, DAFTAR_TARGET } from "./target";

export { PANJANG_IDE };

type StatusSesi = (typeof sesiPenggalian.$inferSelect)["status"];

export type Jawaban = { keputusanId: string; jawaban: string };

/** Isian Pengguna tidak bisa diproses; pesannya aman ditampilkan. */
export class GalatIsian extends Error {
  name = "GalatIsian";
}

const skemaPutaranPertama = z.object({
  keputusan: z.array(skemaKeputusanBaru).min(3).max(8),
});

export type Putaran = { nomor: number; keputusan: Keputusan[] };

/** Kuota gratis bulan ini habis. Pesannya aman ditampilkan dan menyebut tanggal isi ulang. */
export class GalatKuota extends GalatIsian {
  name = "GalatKuota";
}

export function buatMesinPenggalian({
  db,
  model,
  kuota = kuotaDariEnv(),
}: {
  db: Db;
  model: PortModel;
  kuota?: KonfigurasiKuota;
}) {
  /** Total biaya Pemakaian Pengguna sejak awal bulan kalender ini. */
  async function terpakaiBulanIni(userId: string) {
    const { awal } = bulanKuota(kuota.sekarang());
    const [baris] = await db
      .select({ total: sum(pemakaian.biaya) })
      .from(pemakaian)
      .where(and(eq(pemakaian.userId, userId), gte(pemakaian.createdAt, awal)));
    return Number(baris?.total ?? 0);
  }

  /** Penjaga Kuota: dipanggil sebelum setiap panggilan Port Model. */
  async function hasilkanAI<T>(userId: string, permintaan: PermintaanModel<T>) {
    if ((await terpakaiBulanIni(userId)) >= kuota.batasBulanan) {
      const { isiUlang } = bulanKuota(kuota.sekarang());
      throw new GalatKuota(
        `Kuota gratis Anda bulan ini sudah habis. Kuota terisi lagi pada ${formatTanggal(isiUlang)}. Pekerjaan Anda tetap tersimpan.`,
      );
    }
    return model.hasilkan(permintaan);
  }

  async function simpanPemakaian(userId: string, sesiId: string | null, daftar: CatatanPemakaian[]) {
    if (daftar.length === 0) return;
    await db
      .insert(pemakaian)
      .values(daftar.map((p) => ({ ...p, id: crypto.randomUUID(), userId, sesiId })));
  }

  /**
   * Menyimpan Pohon Keputusan baru untuk `sesi` yang dimuat sebelumnya. Penyimpanan hanya
   * berhasil kalau pohon di database masih sama dengan yang dimuat, supaya jawaban dari dua
   * tab (misalnya satu mengirim Putaran, satu mengubah jawaban lama) tidak saling menimpa.
   */
  async function simpanPohon(
    sesi: { id: string; pohon: PohonKeputusan; putaranTerakhir: number },
    pohon: PohonKeputusan,
    nomorBaru: number,
  ) {
    const diperbarui = await db
      .update(sesiPenggalian)
      .set({ pohon, putaranTerakhir: nomorBaru, updatedAt: new Date() })
      .where(
        and(
          eq(sesiPenggalian.id, sesi.id),
          eq(sesiPenggalian.status, "penggalian"),
          eq(sesiPenggalian.putaranTerakhir, sesi.putaranTerakhir),
          eq(sesiPenggalian.pohon, sesi.pohon),
        ),
      )
      .returning({ id: sesiPenggalian.id });
    if (diperbarui.length === 0) {
      throw new GalatIsian("Jawaban sudah diubah di jendela lain. Muat ulang halaman lalu coba lagi.");
    }
  }

  /** Menjalankan satu tahap dengan AI lalu menyimpan hasilnya. */
  async function jalankan(
    userId: string,
    sesi: { id: string; ide: string; targetEksekusi: string; pohon: PohonKeputusan; status: StatusSesi },
    tahap: NamaTahap,
  ) {
    const hasilLama = await muatHasil(sesi.id);
    const bahan: BahanTahap = {
      ide: sesi.ide,
      target: cariTarget(sesi.targetEksekusi) ?? DAFTAR_TARGET[0],
      pohon: sesi.pohon,
      glossary: hasilLama.glossary?.isi,
      spec: hasilLama.spec?.isi,
    };
    const permintaan = { tahap, sistem: promptSistemTahap(tahap), prompt: promptTahap(tahap, bahan) };

    let isi: string;
    let daftarTiket = null;
    try {
      if (tahap === "tiket") {
        const r = await hasilkanAI(userId, { ...permintaan, skema: skemaDaftarTiket });
        await simpanPemakaian(userId, sesi.id, r.pemakaian);
        daftarTiket = r.hasil.tiket;
        isi = tiketKeMarkdown(daftarTiket);
      } else {
        const r = await hasilkanAI(userId, { ...permintaan, skema: skemaDokumen });
        await simpanPemakaian(userId, sesi.id, r.pemakaian);
        isi = r.hasil.isi.trim();
      }
    } catch (e) {
      if (e instanceof GalatModel) await simpanPemakaian(userId, sesi.id, e.pemakaian);
      throw e;
    }
    return { tahap, ...(await simpanHasil(sesi, tahap, { isi, daftarTiket })) };
  }

  /**
   * Menyimpan Hasil Tahap `tahap`, menandai tahap sesudahnya usang, dan memindahkan status sesi
   * ke tahap berikutnya. Status yang dimuat dipakai sebagai kunci: kalau sesi sudah berubah di
   * jendela lain, penyimpanan ditolak.
   */
  async function simpanHasil(
    sesi: { id: string; status: StatusSesi },
    tahap: NamaTahap,
    { isi, daftarTiket }: { isi: string; daftarTiket: TiketBlueprint[] | null },
  ) {
    const status = tahapBerikutnya(tahap);
    await db.transaction(async (tx) => {
      const maju = await tx
        .update(sesiPenggalian)
        .set({ status, updatedAt: new Date() })
        .where(and(eq(sesiPenggalian.id, sesi.id), eq(sesiPenggalian.status, sesi.status)))
        .returning({ id: sesiPenggalian.id });
      if (maju.length === 0) {
        throw new GalatIsian("Sesi ini sudah berubah di jendela lain. Muat ulang halaman.");
      }
      await tx
        .insert(hasilTahap)
        .values({ id: crypto.randomUUID(), sesiId: sesi.id, tahap, isi, daftarTiket })
        .onConflictDoUpdate({
          target: [hasilTahap.sesiId, hasilTahap.tahap],
          set: { isi, daftarTiket, usang: false, updatedAt: new Date() },
        });
      const sesudah = tahapSesudah(tahap);
      if (sesudah.length > 0) {
        await tx
          .update(hasilTahap)
          .set({ usang: true, updatedAt: new Date() })
          .where(and(eq(hasilTahap.sesiId, sesi.id), inArray(hasilTahap.tahap, sesudah)));
      }
    });
    return { status };
  }

  /** Hasil Tahap sesi, per tahap. */
  async function muatHasil(sesiId: string) {
    const baris = await db.select().from(hasilTahap).where(eq(hasilTahap.sesiId, sesiId));
    const hasil: Partial<Record<NamaTahap, (typeof baris)[number]>> = {};
    for (const b of baris) hasil[b.tahap] = b;
    return hasil;
  }

  async function muatSesi(userId: string, sesiId: string) {
    const [sesi] = await db
      .select()
      .from(sesiPenggalian)
      .where(and(eq(sesiPenggalian.id, sesiId), eq(sesiPenggalian.userId, userId)));
    return sesi ?? null;
  }

  async function muatSesiPenggalian(userId: string, sesiId: string) {
    const sesi = await muatSesi(userId, sesiId);
    if (!sesi) throw new GalatIsian("Sesi ini tidak ditemukan.");
    if (sesi.status !== "penggalian") {
      throw new GalatIsian("Tanya-jawab untuk Ide ini sudah ditutup.");
    }
    return sesi;
  }

  return {
    async mulaiSesi({
      userId,
      ide,
      mode,
      targetEksekusi,
    }: {
      userId: string;
      ide: string;
      mode: "awam";
      targetEksekusi: string;
    }): Promise<{ sesiId: string; putaran: Putaran }> {
      const ideBersih = ide.trim();
      if (ideBersih.length < PANJANG_IDE.min) {
        throw new GalatIsian(
          `Ceritakan Ide Anda sedikit lebih panjang (minimal ${PANJANG_IDE.min} karakter).`,
        );
      }
      if (ideBersih.length > PANJANG_IDE.maks) {
        throw new GalatIsian(`Ide terlalu panjang (maksimal ${PANJANG_IDE.maks} karakter).`);
      }
      const target = cariTarget(targetEksekusi);
      if (!target) throw new GalatIsian("Pilih AI pembuat aplikasi yang akan Anda pakai.");

      const kosong: PohonKeputusan = { keputusan: [] };
      let hasil;
      try {
        hasil = await hasilkanAI(userId, {
          tahap: "penggalian",
          skema: skemaPutaranPertama,
          sistem: promptSistemPenggalianAwam(),
          prompt: promptPutaranPertama({ ide: ideBersih, target }),
          periksa: ({ keputusan }) => {
            const masalah = periksaUsulan(kosong, keputusan);
            const pohon = tambahKeputusan(kosong, keputusan);
            if (masalah.length === 0 && putaranBerikutnya(pohon).length === 0) {
              masalah.push("minimal satu Keputusan harus tanpa prasyarat");
            }
            return masalah;
          },
        });
      } catch (e) {
        if (e instanceof GalatModel) await simpanPemakaian(userId, null, e.pemakaian);
        throw e;
      }

      const pohon = tambahKeputusan(kosong, hasil.hasil.keputusan);
      const sesiId = crypto.randomUUID();
      await db.insert(sesiPenggalian).values({
        id: sesiId,
        userId,
        ide: ideBersih,
        mode,
        targetEksekusi: target.id,
        pohon,
        putaranTerakhir: 1,
      });
      await simpanPemakaian(userId, sesiId, hasil.pemakaian);

      return { sesiId, putaran: { nomor: 1, keputusan: putaranBerikutnya(pohon) } };
    },

    /**
     * Mencatat jawaban untuk seluruh Putaran yang sedang berjalan, meminta AI menyesuaikan
     * Pohon Keputusan, lalu mengembalikan Putaran berikutnya. `selesai` berarti tidak ada
     * Keputusan terbuka lagi dan Penggalian bisa ditutup.
     *
     * Kalau Putaran yang dijawab adalah Putaran terakhir menurut batas Mode, AI tidak dipanggil:
     * sisa Keputusan terbuka langsung diisi rekomendasinya (status `otomatis`).
     */
    async kirimJawaban({
      userId,
      sesiId,
      jawaban,
    }: {
      userId: string;
      sesiId: string;
      jawaban: Jawaban[];
    }): Promise<{ selesai: boolean; putaran: Putaran }> {
      const sesi = await muatSesiPenggalian(userId, sesiId);
      const putaran = putaranBerikutnya(sesi.pohon);
      if (putaran.length === 0) throw new GalatIsian("Semua pertanyaan sudah dijawab.");

      const peta = new Map<string, string>();
      for (const j of jawaban) {
        const nomor = putaran.findIndex((k) => k.id === j.keputusanId) + 1;
        if (nomor === 0) {
          throw new GalatIsian(
            "Pertanyaan di halaman ini sudah berubah. Muat ulang halaman lalu coba lagi.",
          );
        }
        const isi = j.jawaban.trim();
        if (!isi) throw new GalatIsian(`Jawaban pertanyaan ${nomor} masih kosong.`);
        if (isi.length > PANJANG_JAWABAN_MAKS) {
          throw new GalatIsian(
            `Jawaban pertanyaan ${nomor} terlalu panjang (maksimal ${PANJANG_JAWABAN_MAKS} karakter).`,
          );
        }
        peta.set(j.keputusanId, isi);
      }
      const belum = putaran.findIndex((k) => !peta.has(k.id));
      if (belum >= 0) throw new GalatIsian(`Pertanyaan ${belum + 1} belum dijawab.`);

      const nomor = sesi.putaranTerakhir;
      const terjawab = catatJawaban(sesi.pohon, peta, nomor);
      if (nomor >= BATAS_PUTARAN[sesi.mode]) {
        const pohon = isiOtomatis(terjawab, nomor);
        await simpanPohon(sesi, pohon, nomor);
        return { selesai: true, putaran: { nomor, keputusan: [] } };
      }

      let hasil;
      try {
        hasil = await hasilkanAI(userId, {
          tahap: "penggalian",
          skema: skemaPerubahan,
          sistem: promptSistemPenggalianAwam(),
          prompt: promptPutaranLanjutan({
            ide: sesi.ide,
            target: cariTarget(sesi.targetEksekusi) ?? DAFTAR_TARGET[0],
            pohon: terjawab,
          }),
          periksa: (perubahan) => terapkanPerubahan(terjawab, perubahan).masalah,
        });
      } catch (e) {
        if (e instanceof GalatModel) await simpanPemakaian(userId, sesiId, e.pemakaian);
        throw e;
      }

      const { pohon } = terapkanPerubahan(terjawab, hasil.hasil);
      const berikutnya = putaranBerikutnya(pohon);
      const nomorBaru = berikutnya.length > 0 ? nomor + 1 : nomor;
      // Pemakaian dicatat dulu: panggilan AI tetap dibayar walau penyimpanan ditolak.
      await simpanPemakaian(userId, sesiId, hasil.pemakaian);
      await simpanPohon(sesi, pohon, nomorBaru);

      return {
        selesai: berikutnya.length === 0,
        putaran: { nomor: nomorBaru, keputusan: berikutnya },
      };
    },

    /**
     * Mengubah jawaban Keputusan yang sudah dijawab (termasuk yang diisi otomatis) selama
     * Penggalian belum ditutup. Turunannya dibuka kembali dan muncul di Putaran yang sedang
     * berjalan; nomor Putaran tidak bertambah dan AI tidak dipanggil.
     */
    async ubahJawaban({
      userId,
      sesiId,
      keputusanId,
      jawaban,
    }: {
      userId: string;
      sesiId: string;
      keputusanId: string;
      jawaban: string;
    }): Promise<{ dibuka: string[] }> {
      const sesi = await muatSesiPenggalian(userId, sesiId);
      const k = sesi.pohon.keputusan.find((x) => x.id === keputusanId);
      if (!k || k.status === "terbuka") {
        throw new GalatIsian("Pertanyaan ini belum dijawab atau sudah berubah. Muat ulang halaman.");
      }
      const isi = jawaban.trim();
      if (!isi) throw new GalatIsian("Jawaban masih kosong.");
      if (isi.length > PANJANG_JAWABAN_MAKS) {
        throw new GalatIsian(`Jawaban terlalu panjang (maksimal ${PANJANG_JAWABAN_MAKS} karakter).`);
      }
      if (k.status === "terjawab" && k.jawaban === isi) return { dibuka: [] };

      const hasil = gantiJawaban(sesi.pohon, keputusanId, isi);
      await simpanPohon(sesi, hasil.pohon, sesi.putaranTerakhir);
      return { dibuka: hasil.dibuka };
    },

    /** "Sudah sesuai": menutup Penggalian dan memindahkan sesi ke tahap Glossary. */
    async tutupPenggalian({ userId, sesiId }: { userId: string; sesiId: string }) {
      const sesi = await muatSesiPenggalian(userId, sesiId);
      if (sesi.pohon.keputusan.some((k) => k.status === "terbuka")) {
        throw new GalatIsian("Masih ada pertanyaan yang belum dijawab.");
      }
      const diperbarui = await db
        .update(sesiPenggalian)
        .set({ status: "glossary", updatedAt: new Date() })
        .where(and(eq(sesiPenggalian.id, sesiId), eq(sesiPenggalian.status, "penggalian")))
        .returning({ id: sesiPenggalian.id });
      if (diperbarui.length === 0) {
        throw new GalatIsian("Tanya-jawab untuk Ide ini sudah ditutup.");
      }
    },

    /**
     * Menghapus permanen Sesi Penggalian milik Pengguna beserta Pohon Keputusannya (dan nanti
     * Hasil Tahap serta Blueprint). Catatan Pemakaian tetap ada, tanpa tautan ke sesi.
     */
    async hapusSesi({ userId, sesiId }: { userId: string; sesiId: string }) {
      const dihapus = await db
        .delete(sesiPenggalian)
        .where(and(eq(sesiPenggalian.id, sesiId), eq(sesiPenggalian.userId, userId)))
        .returning({ id: sesiPenggalian.id });
      if (dihapus.length === 0) throw new GalatIsian("Ide ini tidak ditemukan atau sudah dihapus.");
    },

    /**
     * Sisa kuota bulan ini sebagai perkiraan jumlah Blueprint. Rata-rata biaya per Blueprint
     * dihitung dari sesi yang sudah selesai; selama datanya belum cukup, dipakai nilai awal dari
     * konfigurasi.
     */
    async sisaKuota({ userId }: { userId: string }) {
      const terpakai = await terpakaiBulanIni(userId);
      const perSesi = db
        .select({ biaya: sum(pemakaian.biaya).as("biaya") })
        .from(pemakaian)
        .innerJoin(sesiPenggalian, eq(pemakaian.sesiId, sesiPenggalian.id))
        .where(eq(sesiPenggalian.status, "selesai"))
        .groupBy(pemakaian.sesiId)
        .as("per_sesi");
      const [rata] = await db
        .select({
          jumlah: sql<number>`count(*)::int`,
          rata: sql<string | null>`avg(${perSesi.biaya})`,
        })
        .from(perSesi);
      const biayaBlueprint =
        rata && rata.jumlah >= kuota.minimalData && Number(rata.rata) > 0
          ? Number(rata.rata)
          : kuota.biayaAwalBlueprint;
      const sisa = Math.max(0, kuota.batasBulanan - terpakai);
      return {
        habis: terpakai >= kuota.batasBulanan,
        perkiraanBlueprint: Math.floor(sisa / biayaBlueprint),
        isiUlang: formatTanggal(bulanKuota(kuota.sekarang()).isiUlang),
      };
    },

    /** Sesi Penggalian milik Pengguna, yang terbaru dulu. */
    async daftarSesi({ userId }: { userId: string }) {
      return db
        .select({
          id: sesiPenggalian.id,
          ide: sesiPenggalian.ide,
          status: sesiPenggalian.status,
          putaranTerakhir: sesiPenggalian.putaranTerakhir,
          updatedAt: sesiPenggalian.updatedAt,
        })
        .from(sesiPenggalian)
        .where(eq(sesiPenggalian.userId, userId))
        .orderBy(desc(sesiPenggalian.updatedAt));
    },

    /**
     * Menjalankan tahap sesuai status sesi (glossary → spec → tiket), menyimpan Hasil Tahap-nya
     * dalam Markdown, lalu memajukan status. Tahap hanya membaca Pohon Keputusan dan Hasil Tahap
     * sebelumnya.
     */
    async jalankanTahap({ userId, sesiId }: { userId: string; sesiId: string }) {
      const sesi = await muatSesi(userId, sesiId);
      if (!sesi) throw new GalatIsian("Sesi ini tidak ditemukan.");
      const tahap = sesi.status;
      if (!isTahap(tahap)) {
        throw new GalatIsian(
          tahap === "selesai" ? "Blueprint sudah selesai disusun." : "Tanya-jawab belum ditutup.",
        );
      }
      return jalankan(userId, sesi, tahap);
    },

    /**
     * "Ulangi tahap ini": AI menyusun ulang satu tahap yang sudah punya hasil. Tahap sesudahnya
     * ditandai usang dan harus disusun ulang sebelum Blueprint bisa diambil.
     */
    async ulangiTahap({ userId, sesiId, tahap }: { userId: string; sesiId: string; tahap: NamaTahap }) {
      const sesi = await muatSesi(userId, sesiId);
      if (!sesi) throw new GalatIsian("Sesi ini tidak ditemukan.");
      if (posisiStatus(sesi.status) < URUTAN_TAHAP.indexOf(tahap)) {
        throw new GalatIsian("Tahap sebelumnya perlu disusun dulu.");
      }
      return jalankan(userId, sesi, tahap);
    },

    /**
     * Pengguna mengoreksi isi Hasil Tahap Glossary atau Spec. Tahap sesudahnya ditandai usang,
     * dan status sesi kembali ke tahap berikutnya supaya disusun ulang dari isi yang baru.
     */
    async koreksiTahap({
      userId,
      sesiId,
      tahap,
      isiBaru,
    }: {
      userId: string;
      sesiId: string;
      tahap: NamaTahap;
      isiBaru: string;
    }) {
      if (!TAHAP_BISA_DIKOREKSI.includes(tahap)) {
        throw new GalatIsian("Tahap ini tidak bisa dikoreksi langsung. Pakai Ulangi tahap ini.");
      }
      const sesi = await muatSesi(userId, sesiId);
      if (!sesi) throw new GalatIsian("Sesi ini tidak ditemukan.");
      const hasil = await muatHasil(sesiId);
      const lama = hasil[tahap];
      if (!lama || posisiStatus(sesi.status) <= URUTAN_TAHAP.indexOf(tahap)) {
        throw new GalatIsian("Tahap ini belum disusun, atau perlu disusun ulang dulu.");
      }
      const isi = isiBaru.trim();
      if (!isi) throw new GalatIsian("Isinya masih kosong.");
      if (isi.length > PANJANG_HASIL_MAKS) {
        throw new GalatIsian(`Isinya terlalu panjang (maksimal ${PANJANG_HASIL_MAKS} karakter).`);
      }
      if (isi === lama.isi) return { status: sesi.status };

      return simpanHasil(sesi, tahap, { isi, daftarTiket: lama.daftarTiket });
    },

    /** Blueprint akhir: satu prompt besar yang terurut, sesuai Target Eksekusi. */
    async ambilBlueprint({ userId, sesiId }: { userId: string; sesiId: string }) {
      const sesi = await muatSesi(userId, sesiId);
      if (!sesi) throw new GalatIsian("Sesi ini tidak ditemukan.");
      const hasil = await muatHasil(sesiId);
      const { glossary, spec, tiket } = hasil;
      const usang = URUTAN_TAHAP.filter((t) => hasil[t]?.usang);
      if (usang.length > 0) {
        const nama = usang.map((t) => `"${LABEL_TAHAP[t].judul}"`).join(" dan ");
        throw new GalatIsian(`Tahap ${nama} perlu disusun ulang sebelum Blueprint bisa diambil.`);
      }
      if (sesi.status !== "selesai") throw new GalatIsian("Blueprint belum selesai disusun.");
      if (!glossary || !spec || !tiket?.daftarTiket) {
        throw new GalatIsian("Blueprint belum lengkap. Jalankan ulang tahap yang belum ada.");
      }
      const target = cariTarget(sesi.targetEksekusi) ?? DAFTAR_TARGET[0];
      return {
        target,
        teks: rakitBlueprint({
          ide: sesi.ide,
          target: target.id,
          glossary: glossary.isi,
          spec: spec.isi,
          daftarTiket: tiket.daftarTiket,
        }),
      };
    },

    /** Sesi milik Pengguna beserta Putaran yang sedang berjalan; null kalau tidak ada atau milik orang lain. */
    async ambilSesi({ userId, sesiId }: { userId: string; sesiId: string }) {
      const sesi = await muatSesi(userId, sesiId);
      if (!sesi) return null;
      const putaran: Putaran = { nomor: sesi.putaranTerakhir, keputusan: putaranBerikutnya(sesi.pohon) };
      // Putaran yang masih boleh berjalan, termasuk yang sekarang.
      const sisaBatas = Math.max(1, BATAS_PUTARAN[sesi.mode] - sesi.putaranTerakhir + 1);
      const progres = {
        terjawab: sesi.pohon.keputusan.filter((k) => k.status !== "terbuka").length,
        total: sesi.pohon.keputusan.length,
        sisaPutaran: Math.min(perkiraanSisaPutaran(sesi.pohon), sisaBatas),
        putaranTerakhir: sisaBatas === 1,
      };
      const hasil = await muatHasil(sesiId);
      return { sesi, putaran, progres, hasil, target: cariTarget(sesi.targetEksekusi) };
    },
  };
}

function isTahap(status: string): status is NamaTahap {
  return (URUTAN_TAHAP as readonly string[]).includes(status);
}

export type MesinPenggalian = ReturnType<typeof buatMesinPenggalian>;
