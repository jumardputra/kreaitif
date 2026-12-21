# 10: Penjaga Kuota

**What to build:** Setiap Pengguna mendapat kuota gratis bulanan. Sebelum memulai sesi, Pengguna melihat perkiraan sisa kuota dalam jumlah Blueprint. Ketika kuota habis, panggilan AI ditolak sebelum dijalankan, dan Pengguna melihat pesan sopan beserta tanggal isi ulang (tanggal 1 setiap bulan).

**Blocked by:** 04 (Ide menjadi Putaran pertama)

**Status:** done. Bulan kalender mengikuti WIB. Nilai bawaan (1 USD per bulan, 0.15 USD per Blueprint) perlu disetel setelah ada biaya sungguhan dari OpenRouter.

- [x] Batas kuota bulanan disimpan sebagai nilai biaya dan dikonfigurasi lewat environment
- [x] Penjaga Kuota dipanggil sebelum setiap panggilan Port Model, dan menolak panggilan kalau total Pemakaian Pengguna bulan ini sudah melewati batas
- [x] Sisa kuota ditampilkan sebagai perkiraan jumlah Blueprint, dihitung dari rata-rata biaya per Blueprint (dengan nilai awal dari konfigurasi selama data belum cukup)
- [x] Pesan kuota habis menyebutkan tanggal isi ulang
- [x] Kuota dihitung per bulan kalender
- [x] Tes lewat Mesin Penggalian: Pengguna dengan kuota habis ditolak sebelum Port Model palsu dipanggil; Pemakaian bulan lalu tidak dihitung
