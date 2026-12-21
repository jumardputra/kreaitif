# 10: Penjaga Kuota

**What to build:** Setiap Pengguna mendapat kuota gratis bulanan. Sebelum memulai sesi, Pengguna melihat perkiraan sisa kuota dalam jumlah Blueprint. Ketika kuota habis, panggilan AI ditolak sebelum dijalankan, dan Pengguna melihat pesan sopan beserta tanggal isi ulang (tanggal 1 setiap bulan).

**Blocked by:** 04 (Ide menjadi Putaran pertama)

**Status:** ready-for-agent

- [ ] Batas kuota bulanan disimpan sebagai nilai biaya dan dikonfigurasi lewat environment
- [ ] Penjaga Kuota dipanggil sebelum setiap panggilan Port Model, dan menolak panggilan kalau total Pemakaian Pengguna bulan ini sudah melewati batas
- [ ] Sisa kuota ditampilkan sebagai perkiraan jumlah Blueprint, dihitung dari rata-rata biaya per Blueprint (dengan nilai awal dari konfigurasi selama data belum cukup)
- [ ] Pesan kuota habis menyebutkan tanggal isi ulang
- [ ] Kuota dihitung per bulan kalender
- [ ] Tes lewat Mesin Penggalian: Pengguna dengan kuota habis ditolak sebelum Port Model palsu dipanggil; Pemakaian bulan lalu tidak dihitung
