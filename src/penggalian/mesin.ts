// Mesin Penggalian: satu-satunya tempat logika Sesi Penggalian.
// Antarmuka ini juga seam utama tes (lihat spec M0–M1).
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db";
import { pemakaian, sesiPenggalian } from "@/db/schema";
import {
  periksaUsulan,
  putaranBerikutnya,
  skemaKeputusanBaru,
  tambahKeputusan,
  type Keputusan,
  type PohonKeputusan,
} from "./pohon";
import { GalatModel, type CatatanPemakaian, type PortModel } from "./port-model";
import { promptPutaranPertama, promptSistemPenggalianAwam } from "./prompt";
import { PANJANG_IDE } from "./batas";
import { cariTarget } from "./target";

export { PANJANG_IDE };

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
      const [sesi] = await db
        .select()
        .from(sesiPenggalian)
        .where(and(eq(sesiPenggalian.id, sesiId), eq(sesiPenggalian.userId, userId)));
      if (!sesi) return null;
      const putaran: Putaran = { nomor: sesi.putaranTerakhir, keputusan: putaranBerikutnya(sesi.pohon) };
      return { sesi, putaran, target: cariTarget(sesi.targetEksekusi) };
    },
  };
}

export type MesinPenggalian = ReturnType<typeof buatMesinPenggalian>;
