// Tahap sesudah Penggalian: Glossary, Spec, lalu Tiket. Bentuk data dan aturan murninya.
import { z } from "zod";

export const URUTAN_TAHAP = ["glossary", "spec", "tiket"] as const;
export type NamaTahap = (typeof URUTAN_TAHAP)[number];

/** Nama tahap untuk Pengguna di Mode Awam. */
export const LABEL_TAHAP: Record<NamaTahap, { judul: string; keterangan: string }> = {
  glossary: {
    judul: "Daftar istilah",
    keterangan: "Kata-kata penting di aplikasi Anda beserta artinya, supaya AI memakai istilah yang sama.",
  },
  spec: {
    judul: "Rancangan aplikasi",
    keterangan: "Siapa penggunanya, apa saja yang bisa mereka lakukan, dan apa yang tidak dibuat.",
  },
  tiket: {
    judul: "Langkah pembuatan",
    keterangan: "Urutan pekerjaan untuk AI pembuat aplikasi, dari tampilan dasar sampai fitur terakhir.",
  },
};

/** Tahap sesudah `tahap`, atau `selesai` kalau ini tahap terakhir. */
export function tahapBerikutnya(tahap: NamaTahap): NamaTahap | "selesai" {
  const i = URUTAN_TAHAP.indexOf(tahap);
  return URUTAN_TAHAP[i + 1] ?? "selesai";
}

/** Output AI untuk tahap Glossary dan Spec: satu dokumen Markdown. */
export const skemaDokumen = z.object({
  isi: z
    .string()
    .min(200, "dokumen terlalu pendek")
    .describe("dokumen lengkap dalam Markdown, Bahasa Indonesia sederhana"),
});

export const skemaTiket = z.object({
  judul: z.string().min(1).max(80).describe("judul pendek, misalnya `Tampilan dasar kuis`"),
  tujuan: z.string().min(1).describe("1-2 kalimat untuk Pengguna: apa yang bisa dicoba setelah langkah ini"),
  perintah: z
    .string()
    .min(50)
    .describe("perintah lengkap untuk AI pembuat aplikasi, cukup untuk dikerjakan tanpa bertanya"),
  periksa: z
    .array(z.string().min(1))
    .min(1)
    .max(6)
    .describe("cara Pengguna mengecek bahwa langkah ini berhasil, dari layar aplikasinya"),
});

export type TiketBlueprint = z.infer<typeof skemaTiket>;

export const skemaDaftarTiket = z.object({
  tiket: z.array(skemaTiket).min(2).max(12),
});

/** Isi Markdown Hasil Tahap Tiket, untuk ditampilkan kepada Pengguna. */
export function tiketKeMarkdown(daftar: TiketBlueprint[]): string {
  return daftar
    .map(
      (t, i) =>
        `## Langkah ${i + 1}: ${t.judul}\n\n${t.tujuan}\n\n**Cara mengecek:**\n\n${t.periksa
          .map((p) => `- ${p}`)
          .join("\n")}`,
    )
    .join("\n\n");
}

/** Tahap yang hasilnya boleh dikoreksi langsung oleh Pengguna. */
export const TAHAP_BISA_DIKOREKSI: readonly NamaTahap[] = ["glossary", "spec"];

/** Tahap-tahap sesudah `tahap`. */
export function tahapSesudah(tahap: NamaTahap): NamaTahap[] {
  return URUTAN_TAHAP.slice(URUTAN_TAHAP.indexOf(tahap) + 1);
}

/**
 * Urutan sebuah status sesi di antara tahap: posisi tahap yang menunggu dijalankan,
 * atau sesudah tahap terakhir kalau `selesai`.
 */
export function posisiStatus(status: string): number {
  const i = URUTAN_TAHAP.indexOf(status as NamaTahap);
  return status === "selesai" ? URUTAN_TAHAP.length : i;
}
