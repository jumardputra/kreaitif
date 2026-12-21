# 06: Batas Putaran dan Keputusan otomatis

**What to build:** Sesi Penggalian di Mode Awam berhenti setelah 6 Putaran. Sisa Keputusan terbuka diisi dengan jawaban rekomendasi dan diberi status `otomatis`. Pengguna diberi tahu Keputusan mana saja yang terisi otomatis dan masih bisa mengubahnya sebelum menekan "Sudah sesuai".

**Blocked by:** 05 (Menjawab Putaran sampai Penggalian ditutup)

**Status:** done. Mengubah jawaban otomatis sebelum "Sudah sesuai" memakai fitur tiket 07.

- [x] Batas Putaran per Mode bisa dikonfigurasi (Awam = 6)
- [x] Ketika batas tercapai, semua Keputusan terbuka menjadi `otomatis` dengan jawaban rekomendasi, tanpa panggilan AI tambahan
- [x] Ringkasan Keputusan menandai Keputusan `otomatis` dengan jelas
- [x] Tes: setelah Putaran ke-6, tidak ada Putaran baru dan semua sisa Keputusan berstatus `otomatis`
