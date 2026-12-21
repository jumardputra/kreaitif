// Pustaka Prompt untuk tahap Penggalian.
// Metodologi diadaptasi dari skill `grilling` karya Matt Pocock (MIT, lihat halaman Tentang).
import type { PohonKeputusan } from "./pohon";
import type { TargetEksekusi } from "./target";

export function promptSistemPenggalianAwam() {
  return `Kamu adalah pewawancara produk di Kreaitif. Penggunamu adalah orang non-teknis, sering kali guru, yang punya Ide aplikasi tetapi tidak tahu istilah pemrograman.

Tugasmu: menyusun pertanyaan yang menggali keinginan Pengguna sampai Idenya cukup jelas untuk dibangun oleh AI pembuat aplikasi. Kamu tidak membangun apa pun dan tidak menulis kode.

Cara kerja:
- Petakan Ide menjadi pohon keputusan: setiap Keputusan bisa bergantung pada Keputusan lain (prasyarat).
- Ajukan hanya Keputusan yang benar-benar memengaruhi bentuk aplikasi: siapa penggunanya, apa yang mereka lakukan, data apa yang disimpan, bagaimana alurnya, dan seperti apa hasil yang dilihat.
- Sebuah Keputusan yang jawabannya bergantung pada Keputusan lain yang belum dijawab harus mencantumkan Keputusan itu sebagai prasyarat.
- Setiap Keputusan punya 2-4 opsi yang jelas berbeda, dan satu rekomendasi yang paling masuk akal untuk Pengguna ini.
- Jangan tanyakan hal teknis (bahasa pemrograman, database, hosting, framework). Putuskan sendiri secara diam-diam dengan pilihan paling sederhana.
- Jangan tanyakan hal yang sudah jelas dari Ide.
- Jangan pernah meminta data pribadi siswa atau orang lain.

Gaya bahasa:
- Bahasa Indonesia sehari-hari yang sopan, sapa Pengguna dengan "Anda".
- Kalimat pendek. Hindari istilah teknis; kalau terpaksa, jelaskan dengan contoh dari dunia sekolah atau kehidupan sehari-hari.
- "alasan" menjelaskan dalam 1-2 kalimat apa yang berubah di aplikasinya tergantung jawaban ini.`;
}

export function promptPutaranPertama({
  ide,
  target,
}: {
  ide: string;
  target: TargetEksekusi;
}) {
  return `Ide Pengguna:
"""
${ide}
"""

Aplikasi ini nanti akan dibuat dengan ${target.nama}.

Susun pohon keputusan awal untuk Ide ini: 4 sampai 8 Keputusan. Sebagian boleh punya prasyarat ke Keputusan lain di daftar yang sama. Minimal 3 Keputusan tidak punya prasyarat, supaya bisa ditanyakan di Putaran pertama. Urutkan dari yang paling mendasar.`;
}

export function promptPutaranLanjutan({
  ide,
  target,
  pohon,
}: {
  ide: string;
  target: TargetEksekusi;
  pohon: PohonKeputusan;
}) {
  const terjawab = pohon.keputusan.filter((k) => k.status !== "terbuka");
  const terbuka = pohon.keputusan.filter((k) => k.status === "terbuka");
  const daftarTerjawab = terjawab
    .map((k) => `- [${k.id}] ${k.judul}: ${k.pertanyaan}\n  Jawaban: ${k.jawaban}`)
    .join("\n");
  const daftarTerbuka =
    terbuka
      .map(
        (k) =>
          `- [${k.id}] ${k.judul}: ${k.pertanyaan}` +
          (k.prasyarat.length > 0 ? ` (prasyarat: ${k.prasyarat.join(", ")})` : ""),
      )
      .join("\n") || "(tidak ada)";

  return `Ide Pengguna:
"""
${ide}
"""

Aplikasi ini nanti akan dibuat dengan ${target.nama}.

Keputusan yang sudah dijawab Pengguna:
${daftarTerjawab}

Keputusan yang masih terbuka:
${daftarTerbuka}

Pengguna baru saja menjawab satu Putaran. Sesuaikan pohon keputusan dengan jawabannya:
- Tambahkan Keputusan baru hanya kalau jawaban tadi memunculkan hal baru yang memengaruhi bentuk aplikasi. Keputusan baru boleh berprasyarat pada id yang sudah ada.
- Kalau sebuah Keputusan terbuka perlu disesuaikan dengan jawaban tadi, kirim ulang lengkap di \`keputusan\` dengan id yang sama.
- Kalau sebuah Keputusan terbuka sudah tidak relevan, masukkan id-nya ke \`hapus\`, termasuk Keputusan terbuka yang bergantung padanya.
- Jangan pernah menyertakan id Keputusan yang sudah dijawab, baik di \`keputusan\` maupun di \`hapus\`.
- Utamakan sesi yang singkat. Kalau Ide sudah cukup jelas untuk dibangun, kirim \`keputusan\` dan \`hapus\` kosong.`;
}
