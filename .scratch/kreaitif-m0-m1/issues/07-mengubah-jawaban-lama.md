# 07: Mengubah jawaban lama

**What to build:** Selama Penggalian belum ditutup, Pengguna bisa membuka Putaran sebelumnya dan mengubah jawabannya. Keputusan yang bergantung pada jawaban itu dibuka kembali, sehingga muncul lagi di Putaran berikutnya.

**Blocked by:** 05 (Menjawab Putaran sampai Penggalian ditutup)

**Status:** ready-for-agent

- [ ] `ubahJawaban(sesi, keputusan, jawaban)` memperbarui Keputusan dan mengembalikan semua Keputusan turunannya (langsung maupun tidak langsung) ke status `terbuka`
- [ ] Riwayat Putaran bisa dibuka dan jawabannya bisa diedit dari antarmuka
- [ ] Mengubah jawaban tidak menambah hitungan Putaran untuk Keputusan yang tidak terpengaruh
- [ ] Tes: mengubah jawaban A membuka kembali B (prasyaratnya A) dan C (prasyaratnya B), tetapi tidak menyentuh D yang tidak bergantung pada A
