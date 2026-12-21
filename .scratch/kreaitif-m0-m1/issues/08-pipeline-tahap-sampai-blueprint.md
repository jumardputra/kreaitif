# 08: Pipeline tahap sampai Blueprint bisa disalin

**What to build:** Setelah Penggalian ditutup, Kreaitif menjalankan tahap Glossary proyek, Spec, dan Tiket secara berurutan. Pengguna melihat setiap Hasil Tahap dalam Bahasa Indonesia yang sederhana. Di akhir, Pengguna menerima Blueprint berupa satu prompt besar yang terurut (tampilan dasar dulu, lalu fitur demi fitur), bisa menyalinnya dengan satu tombol, dan membaca petunjuk singkat untuk app builder pilihannya.

**Blocked by:** 05 (Menjawab Putaran sampai Penggalian ditutup)

**Status:** done. Kualitas prompt tahap belum dicoba dengan AI sungguhan (menunggu OPENROUTER_API_KEY); penyetelannya di tiket 13.

- [x] `jalankanTahap(sesi)` menjalankan tahap berikutnya sesuai status: `glossary` → `spec` → `tiket` → `selesai`
- [x] Setiap tahap hanya membaca Pohon Keputusan dan Hasil Tahap sebelumnya, tidak pernah transkrip
- [x] Hasil Tahap disimpan dalam format Markdown per tahap
- [x] Prompt tahap diadaptasi dari `domain-modeling`, `to-spec`, dan `to-tickets`
- [x] `ambilBlueprint(sesi)` merakit Tiket menjadi satu prompt besar yang terurut, sesuai Target Eksekusi
- [x] Tombol salin Blueprint dan petunjuk pemakaian untuk Claude, Google AI Studio, dan Lovable
- [x] Pemakaian tercatat untuk setiap tahap
- [x] Tes dengan Port Model palsu: sesi yang ditutup melewati semua tahap sampai `selesai`, dan Blueprint memuat semua Tiket secara berurutan
