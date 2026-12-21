"use server";

import { redirect } from "next/navigation";
import { wajibMasuk } from "@/lib/pengguna";
import { getMesinPenggalian } from "@/penggalian";
import { GalatIsian } from "@/penggalian/mesin";

export type HasilMulai = { galat: string; ide: string; target: string } | null;

export async function mulaiSesiAction(_: HasilMulai, form: FormData): Promise<HasilMulai> {
  const user = await wajibMasuk();
  const ide = String(form.get("ide") ?? "");
  const target = String(form.get("target") ?? "");

  let sesiId: string;
  try {
    ({ sesiId } = await getMesinPenggalian().mulaiSesi({
      userId: user.id,
      ide,
      mode: "awam",
      targetEksekusi: target,
    }));
  } catch (e) {
    if (e instanceof GalatIsian) return { galat: e.message, ide, target };
    console.error("[Kreaitif] Gagal memulai Sesi Penggalian:", e);
    return {
      galat: "Kreaitif belum bisa menyusun pertanyaan saat ini. Ide Anda tetap ada di sini; coba lagi sebentar lagi.",
      ide,
      target,
    };
  }
  redirect(`/ide/${sesiId}`);
}
