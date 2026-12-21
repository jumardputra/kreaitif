// Perakit Blueprint untuk Target Eksekusi AI app builder (M1).
// Pilihan app builder hanya mengubah pembuka prompt dan petunjuk pemakaian.
import type { TiketBlueprint } from "./tahap";
import type { IdTarget } from "./target";

const PEMBUKA: Record<IdTarget, string> = {
  claude:
    "Buatkan aplikasi ini sebagai artifact yang bisa langsung dipakai di percakapan ini.",
  "google-ai-studio":
    "Buatkan aplikasi web ini di mode Build. Pakai penyimpanan di browser kalau aplikasinya perlu mengingat data.",
  lovable:
    "Buatkan aplikasi web ini. Kalau aplikasinya perlu menyimpan data untuk banyak orang, siapkan penyimpanannya dan beri tahu saya kalau perlu menghubungkan layanan lain.",
};

/** Satu prompt besar yang terurut: konteks dulu, lalu Tiket satu per satu. */
export function rakitBlueprint({
  ide,
  target,
  glossary,
  spec,
  daftarTiket,
}: {
  ide: string;
  target: IdTarget;
  glossary: string;
  spec: string;
  daftarTiket: TiketBlueprint[];
}): string {
  const tiket = daftarTiket
    .map(
      (t, i) =>
        `### Langkah ${i + 1} dari ${daftarTiket.length}: ${t.judul}\n\n${t.perintah}\n\nSelesai kalau:\n${t.periksa
          .map((p) => `- ${p}`)
          .join("\n")}`,
    )
    .join("\n\n");

  return `${PEMBUKA[target]}

Ide saya: ${ide}

Kerjakan secara bertahap. Mulai dari Langkah 1 saja. Setelah satu langkah selesai, berhenti dan tunggu saya mengecek hasilnya; saya akan menulis "lanjut" untuk langkah berikutnya. Jangan mengubah bagian yang sudah berjalan kecuali diminta di langkah itu. Pakai istilah persis seperti di daftar istilah, termasuk di tampilan aplikasi.

## Daftar istilah

${turunkanJudul(glossary)}

## Rancangan aplikasi

${turunkanJudul(spec)}

## Langkah pembuatan

${tiket}
`;
}

/**
 * Judul utama Hasil Tahap dibuang (diganti judul bagian Blueprint), dan judul lain diturunkan
 * supaya berada di bawahnya: minimal tingkat 3.
 */
function turunkanJudul(markdown: string): string {
  return markdown
    .replace(/^#\s+(Daftar istilah|Rancangan aplikasi)\s*\n+/m, "")
    .replace(/^(#{1,5})\s/gm, (_, pagar: string) => `${"#".repeat(Math.max(3, pagar.length + 1))} `);
}

/** Petunjuk singkat memakai Blueprint di app builder pilihan Pengguna. */
export const PETUNJUK: Record<IdTarget, { buka: string; langkah: string[] }> = {
  claude: {
    buka: "https://claude.ai/new",
    langkah: [
      "Buka Claude, lalu mulai percakapan baru.",
      "Tempel Blueprint, lalu kirim. Claude mengerjakan Langkah 1 dan menampilkan aplikasinya di samping percakapan.",
      "Coba aplikasinya. Kalau sudah sesuai dengan bagian \"Selesai kalau\", tulis \"lanjut\".",
      "Ulangi sampai langkah terakhir. Kalau ada yang salah, ceritakan apa yang Anda lihat sebelum menulis \"lanjut\".",
    ],
  },
  "google-ai-studio": {
    buka: "https://aistudio.google.com/apps",
    langkah: [
      "Buka Google AI Studio dengan akun Google Anda, lalu pilih Build.",
      "Tempel Blueprint di kolom perintah, lalu jalankan. AI Studio mengerjakan Langkah 1 dan menampilkan pratinjaunya.",
      "Coba aplikasinya di pratinjau. Kalau sudah sesuai dengan bagian \"Selesai kalau\", tulis \"lanjut\".",
      "Ulangi sampai langkah terakhir. Simpan atau bagikan aplikasinya dari menu AI Studio.",
    ],
  },
  lovable: {
    buka: "https://lovable.dev",
    langkah: [
      "Buka Lovable dan masuk ke akun Anda.",
      "Tempel Blueprint di kolom pembuka proyek baru, lalu kirim. Lovable mengerjakan Langkah 1.",
      "Coba aplikasinya di pratinjau. Kalau sudah sesuai dengan bagian \"Selesai kalau\", tulis \"lanjut\".",
      "Ulangi sampai langkah terakhir, lalu tekan Publish untuk mendapatkan alamat situsnya.",
    ],
  },
};
