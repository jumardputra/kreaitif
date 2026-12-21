"use server";

import { redirect } from "next/navigation";
import { wajibMasuk } from "@/lib/pengguna";
import { getMesinPenggalian } from "@/penggalian";
import { GalatIsian, type Jawaban } from "@/penggalian/mesin";
import type { NamaTahap } from "@/penggalian/tahap";
import { PILIHAN_LAIN } from "./isian";

/** Galat beserta isian form, supaya pilihan Pengguna tidak hilang. */
export type HasilJawab = { galat: string; isian: Record<string, string> } | null;
export type HasilTutup = { galat: string } | null;

export async function kirimJawabanAction(
  sesiId: string,
  _: HasilJawab,
  form: FormData,
): Promise<HasilJawab> {
  const user = await wajibMasuk();
  const mesin = getMesinPenggalian();
  const isian: Record<string, string> = {};
  for (const [nama, nilai] of form) {
    if (typeof nilai === "string" && /^(pilihan|lain):/.test(nama)) isian[nama] = nilai;
  }

  try {
    let jawaban: Jawaban[];
    if (form.get("aksi") === "rekomendasi") {
      const data = await mesin.ambilSesi({ userId: user.id, sesiId });
      if (!data) throw new GalatIsian("Sesi ini tidak ditemukan.");
      jawaban = data.putaran.keputusan.map((k) => ({ keputusanId: k.id, jawaban: k.rekomendasi }));
    } else {
      jawaban = Object.entries(isian)
        .filter(([nama]) => nama.startsWith("pilihan:"))
        .map(([nama, pilihan]) => {
          const id = nama.slice("pilihan:".length);
          return {
            keputusanId: id,
            jawaban: pilihan === PILIHAN_LAIN ? (isian[`lain:${id}`] ?? "") : pilihan,
          };
        });
    }
    await mesin.kirimJawaban({ userId: user.id, sesiId, jawaban });
  } catch (e) {
    if (e instanceof GalatIsian) return { galat: e.message, isian };
    console.error("[Kreaitif] Gagal mengirim jawaban:", e);
    return {
      galat:
        "Kreaitif belum bisa menyusun pertanyaan berikutnya. Jawaban Anda masih ada di sini; coba kirim lagi sebentar lagi.",
      isian,
    };
  }
  redirect(`/ide/${sesiId}`);
}

export async function tutupPenggalianAction(sesiId: string): Promise<HasilTutup> {
  const user = await wajibMasuk();
  try {
    await getMesinPenggalian().tutupPenggalian({ userId: user.id, sesiId });
  } catch (e) {
    if (e instanceof GalatIsian) return { galat: e.message };
    console.error("[Kreaitif] Gagal menutup Penggalian:", e);
    return { galat: "Gagal menyimpan. Coba lagi sebentar lagi." };
  }
  redirect(`/ide/${sesiId}`);
}

export type HasilUbah = { galat: string } | null;

/** Mengubah jawaban satu Keputusan lama. Kolom form: `pilihan` dan `lain`. */
export async function ubahJawabanAction(
  sesiId: string,
  keputusanId: string,
  _: HasilUbah,
  form: FormData,
): Promise<HasilUbah> {
  const user = await wajibMasuk();
  const pilihan = String(form.get("pilihan") ?? "");
  const jawaban = pilihan === PILIHAN_LAIN ? String(form.get("lain") ?? "") : pilihan;
  try {
    await getMesinPenggalian().ubahJawaban({ userId: user.id, sesiId, keputusanId, jawaban });
  } catch (e) {
    if (e instanceof GalatIsian) return { galat: e.message };
    console.error("[Kreaitif] Gagal mengubah jawaban:", e);
    return { galat: "Gagal menyimpan. Coba lagi sebentar lagi." };
  }
  redirect(`/ide/${sesiId}`);
}

export type HasilTahapAction = { galat: string } | null;

/** Menjalankan tahap berikutnya (Glossary, Spec, atau Tiket). */
export async function jalankanTahapAction(sesiId: string): Promise<HasilTahapAction> {
  const user = await wajibMasuk();
  try {
    await getMesinPenggalian().jalankanTahap({ userId: user.id, sesiId });
  } catch (e) {
    if (e instanceof GalatIsian) return { galat: e.message };
    console.error("[Kreaitif] Gagal menjalankan tahap:", e);
    return { galat: "Kreaitif belum bisa menyusun tahap ini. Coba lagi sebentar lagi." };
  }
  redirect(`/ide/${sesiId}`);
}

/** "Ulangi tahap ini": AI menyusun ulang satu tahap. */
export async function ulangiTahapAction(
  sesiId: string,
  tahap: NamaTahap,
): Promise<HasilTahapAction> {
  const user = await wajibMasuk();
  try {
    await getMesinPenggalian().ulangiTahap({ userId: user.id, sesiId, tahap });
  } catch (e) {
    if (e instanceof GalatIsian) return { galat: e.message };
    console.error("[Kreaitif] Gagal mengulang tahap:", e);
    return { galat: "Kreaitif belum bisa menyusun ulang tahap ini. Coba lagi sebentar lagi." };
  }
  redirect(`/ide/${sesiId}`);
}

/** Pengguna mengoreksi isi Glossary atau Spec. Kolom form: `isi`. */
export async function koreksiTahapAction(
  sesiId: string,
  tahap: NamaTahap,
  _: HasilTahapAction,
  form: FormData,
): Promise<HasilTahapAction> {
  const user = await wajibMasuk();
  try {
    await getMesinPenggalian().koreksiTahap({
      userId: user.id,
      sesiId,
      tahap,
      isiBaru: String(form.get("isi") ?? ""),
    });
  } catch (e) {
    if (e instanceof GalatIsian) return { galat: e.message };
    console.error("[Kreaitif] Gagal menyimpan koreksi:", e);
    return { galat: "Gagal menyimpan. Coba lagi sebentar lagi." };
  }
  redirect(`/ide/${sesiId}`);
}
