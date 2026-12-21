# 12: Tes end-to-end alur bahagia

**What to build:** Satu tes Playwright membuktikan alur utama berfungsi di browser sungguhan: login, mengetik Ide, menerima rekomendasi beberapa Putaran, menutup Penggalian, menjalankan semua tahap, lalu menyalin Blueprint.

**Blocked by:** 08 (Pipeline tahap sampai Blueprint bisa disalin)

**Status:** ready-for-agent

- [ ] Provider login khusus tes yang hanya aktif di lingkungan tes
- [ ] Port Model palsu dipakai, sehingga tes tidak memanggil AI sungguhan dan tidak memakan biaya
- [ ] Tes mencakup: login → Ide → terima semua rekomendasi → "Sudah sesuai" → semua tahap → Blueprint tampil → tombol salin mengisi clipboard
- [ ] Tes berjalan di CI dan menggagalkan deploy kalau gagal
