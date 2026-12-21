// Pustaka Prompt untuk tahap Glossary, Spec, dan Tiket (Mode Awam).
// Metodologi diadaptasi dari skill `domain-modeling`, `to-spec`, dan `to-tickets` karya
// Matt Pocock (MIT, lihat halaman Tentang). Setiap tahap hanya membaca Pohon Keputusan dan
// Hasil Tahap sebelumnya, tidak pernah transkrip.
import type { PohonKeputusan } from "./pohon";
import type { NamaTahap } from "./tahap";
import type { TargetEksekusi } from "./target";

export type BahanTahap = {
  ide: string;
  target: TargetEksekusi;
  pohon: PohonKeputusan;
  /** Hasil Tahap sebelumnya yang sudah ada, dalam Markdown. */
  glossary?: string;
  spec?: string;
};

const GAYA = `Gaya bahasa:
- Bahasa Indonesia sehari-hari yang sopan. Pembacanya guru atau orang non-teknis.
- Kalimat pendek. Hindari istilah pemrograman; kalau terpaksa, jelaskan dengan contoh dari dunia sekolah.
- Jangan menambah fitur yang tidak diminta Pengguna dan tidak tersirat dari jawabannya.
- Jangan memasukkan data pribadi siswa atau orang lain.`;

export function promptSistemTahap(tahap: NamaTahap): string {
  if (tahap === "glossary") {
    return `Kamu menyusun daftar istilah untuk sebuah aplikasi yang akan dibuat oleh AI pembuat aplikasi.

Tujuannya: Pengguna, AI, dan tampilan aplikasi memakai kata yang sama untuk hal yang sama.

Cara kerja:
- Ambil kata benda dan peran penting dari Ide dan jawaban Pengguna: siapa penggunanya, benda apa yang disimpan atau ditampilkan, dan kejadian penting di aplikasinya.
- Untuk setiap istilah, tulis artinya dalam satu atau dua kalimat, dari sudut pandang aplikasi ini.
- Kalau ada beberapa kata untuk hal yang sama, pilih satu yang paling akrab bagi Pengguna dan sebutkan kata lain yang sebaiknya dihindari.
- Tambahkan bagian singkat "Hubungan" yang menjelaskan hubungan antaristilah, misalnya "Satu Kuis berisi banyak Soal".
- Istilah teknis (database, server, framework) tidak termasuk.

Format Markdown:
- Judul "# Daftar istilah"
- Setiap istilah: "**Nama istilah**: arti." lalu baris "_Hindari_: ..." kalau ada.
- Bagian "## Hubungan" berisi daftar poin.

${GAYA}`;
  }

  if (tahap === "spec") {
    return `Kamu menyusun rancangan aplikasi dari Ide dan jawaban Pengguna, untuk dibangun oleh AI pembuat aplikasi.

Cara kerja:
- Pakai istilah persis seperti di daftar istilah.
- Setiap jawaban Pengguna harus tercermin di rancangan. Jawaban yang "diisi otomatis" tetap dipakai.
- Tulis perilaku yang terlihat oleh pemakai aplikasi, bukan cara membuatnya.
- Tentukan batas dengan tegas: apa yang tidak dibuat sekarang.

Format Markdown, dengan bagian berikut secara berurutan:
- "# Rancangan aplikasi"
- "## Masalah yang diselesaikan": satu paragraf.
- "## Pemakai": siapa saja dan apa tujuan masing-masing.
- "## Yang bisa dilakukan": daftar bernomor berbentuk "Sebagai <pemakai>, saya bisa <tindakan>, supaya <manfaat>." Lengkap, mencakup semua jawaban Pengguna.
- "## Tampilan": halaman atau layar utama dan isinya.
- "## Data yang disimpan": apa yang perlu diingat aplikasi dan di mana (misalnya hanya di perangkat, atau di penyimpanan bawaan app builder).
- "## Tidak dibuat sekarang": daftar poin.

${GAYA}`;
  }

  return `Kamu memecah rancangan aplikasi menjadi langkah pembuatan (Tiket) untuk AI pembuat aplikasi.

Cara kerja:
- Setiap Tiket adalah irisan tipis yang utuh: setelah dikerjakan, Pengguna bisa membuka aplikasinya dan mencoba sesuatu yang baru. Jangan memisah per lapisan (misalnya "buat database", lalu "buat tampilan").
- Tiket pertama selalu tampilan dasar: kerangka aplikasi dengan halaman utama dan data contoh, tanpa fitur lengkap.
- Tiket berikutnya menambah fitur satu per satu, urut dari yang paling penting bagi pemakai utama.
- Tiket terakhir merapikan tampilan dan pesan-pesan untuk pemakai.
- Cukup 3 sampai 8 Tiket untuk aplikasi kecil. Jangan membuat Tiket yang tidak ada dasarnya di rancangan.
- \`perintah\` ditulis untuk AI pembuat aplikasi: jelas, lengkap, memakai istilah dari daftar istilah, menyebut apa yang harus berubah dan apa yang tidak boleh rusak. Jangan menyebut bahasa pemrograman atau framework tertentu kecuali app builder-nya mengharuskan.
- \`tujuan\` dan \`periksa\` ditulis untuk Pengguna: apa yang bisa dicoba dan cara mengeceknya dari layar.

${GAYA}`;
}

export function promptTahap(tahap: NamaTahap, bahan: BahanTahap): string {
  const jawaban = bahan.pohon.keputusan
    .filter((k) => k.status !== "terbuka")
    .map(
      (k) =>
        `- ${k.judul}: ${k.pertanyaan}\n  Jawaban: ${k.jawaban}` +
        (k.status === "otomatis" ? " (diisi otomatis dengan rekomendasi)" : ""),
    )
    .join("\n");

  const bagian = [
    `Ide Pengguna:\n"""\n${bahan.ide}\n"""`,
    `Aplikasi ini akan dibuat dengan ${bahan.target.nama}.`,
    `Jawaban Pengguna:\n${jawaban}`,
  ];
  if (tahap !== "glossary" && bahan.glossary) bagian.push(`Daftar istilah:\n"""\n${bahan.glossary}\n"""`);
  if (tahap === "tiket" && bahan.spec) bagian.push(`Rancangan aplikasi:\n"""\n${bahan.spec}\n"""`);

  const tugas = {
    glossary: "Susun daftar istilah untuk aplikasi ini.",
    spec: "Susun rancangan aplikasi ini.",
    tiket: "Pecah rancangan ini menjadi Tiket yang berurutan.",
  }[tahap];
  bagian.push(tugas);
  return bagian.join("\n\n");
}
