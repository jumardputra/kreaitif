"use server";

import { redirect } from "next/navigation";
import { wajibMasuk } from "@/lib/pengguna";
import { getMesinPenggalian } from "@/penggalian";
import { GalatIsian } from "@/penggalian/mesin";

export type HasilHapus = { galat: string } | null;

export async function hapusSesiAction(sesiId: string): Promise<HasilHapus> {
  const user = await wajibMasuk();
  try {
    await getMesinPenggalian().hapusSesi({ userId: user.id, sesiId });
  } catch (e) {
    if (e instanceof GalatIsian) return { galat: e.message };
    console.error("[Kreaitif] Gagal menghapus sesi:", e);
    return { galat: "Gagal menghapus. Coba lagi sebentar lagi." };
  }
  redirect("/ide");
}
