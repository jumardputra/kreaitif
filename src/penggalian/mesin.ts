// Mesin Penggalian: satu-satunya tempat logika Sesi Penggalian.
// Antarmuka ini juga seam utama tes (lihat spec M0–M1).
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db";
import { pemakaian, sesiPenggalian } from "@/db/schema";
import {
  catatJawaban,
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
import { GalatModel, type CatatanPemakaian, type PortModel } from "./port-model";
import { promptPutaranLanjutan, promptPutaranPertama, promptSistemPenggalianAwam } from "./prompt";
import { BATAS_PUTARAN, PANJANG_IDE, PANJANG_JAWABAN_MAKS } from "./batas";
import { cariTarget, DAFTAR_TARGET } from "./target";

export { PANJANG_IDE };

export type Jawaban = { keputusanId: string; jawaban: string };

/** Isian Pengguna tidak bisa diproses; pesannya aman ditampilkan. */
export class GalatIsian extends Error {
  name = "GalatIsian";
}

const skemaPutaranPertama = z.object({
  keputusan: z.array(skemaKeputusanBaru).min(3).max(8),
});

export type Putaran = { nomor: number; keputusan: Keputusan[] };

export function buatMesinPenggalian({ db, model }: { db: Db; model: PortModel }) {
  async function simpanPemakaian(userId: string, sesiId: string | null, daftar: CatatanPemakaian[]) {
    if (daftar.length === 0) return;
    await db
      .insert(pemakaian)
      .values(daftar.map((p) => ({ ...p, id: crypto.randomUUID(), userId, sesiId })));
  }

  /**
   * Menyimpan Pohon Keputusan setelah Putaran `nomorLama` dijawab. Syarat nomor Putaran
   * mencegah jawaban ganda dari dua tab menimpa satu sama lain.
   */
  async function simpanPohon(
    sesiId: string,
    nomorLama: number,
    pohon: PohonKeputusan,
    nomorBaru: number,
  ) {
    const diperbarui = await db
      .update(sesiPenggalian)
      .set({ pohon, putaranTerakhir: nomorBaru, updatedAt: new Date() })
      .where(
        and(
          eq(sesiPenggalian.id, sesiId),
          eq(sesiPenggalian.status, "penggalian"),
          eq(sesiPenggalian.putaranTerakhir, nomorLama),
        ),
      )
      .returning({ id: sesiPenggalian.id });
    if (diperbarui.length === 0) {
      throw new GalatIsian("Putaran ini sudah dijawab di jendela lain. Muat ulang halaman.");
    }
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
        hasil = await model.hasilkan({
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
        await simpanPohon(sesiId, nomor, pohon, nomor);
        return { selesai: true, putaran: { nomor, keputusan: [] } };
      }

      let hasil;
      try {
        hasil = await model.hasilkan({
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
      await simpanPohon(sesiId, nomor, pohon, nomorBaru);

      return {
        selesai: berikutnya.length === 0,
        putaran: { nomor: nomorBaru, keputusan: berikutnya },
      };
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

    /** Sesi Penggalian milik Pengguna, yang terbaru dulu. */
    async daftarSesi({ userId }: { userId: string }) {
      return db
        .select({
          id: sesiPenggalian.id,
          ide: sesiPenggalian.ide,
          status: sesiPenggalian.status,
          updatedAt: sesiPenggalian.updatedAt,
        })
        .from(sesiPenggalian)
        .where(eq(sesiPenggalian.userId, userId))
        .orderBy(desc(sesiPenggalian.updatedAt));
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
      return { sesi, putaran, progres, target: cariTarget(sesi.targetEksekusi) };
    },
  };
}

export type MesinPenggalian = ReturnType<typeof buatMesinPenggalian>;
