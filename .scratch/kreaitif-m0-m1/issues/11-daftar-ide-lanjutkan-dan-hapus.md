# 11: Daftar Ide, lanjutkan sesi, dan hapus permanen

**What to build:** Pengguna melihat daftar semua Ide beserta status sesinya. Ia bisa membuka kembali sesi yang belum selesai di posisi terakhirnya, membuka Blueprint yang sudah jadi, dan menghapus permanen sebuah Sesi Penggalian beserta semua datanya.

**Blocked by:** 04 (Ide menjadi Putaran pertama)

**Status:** ready-for-agent

- [ ] Daftar Ide menampilkan potongan Ide, status sesi, dan tanggal terakhir diubah, mulai dari yang terbaru
- [ ] Membuka sesi yang belum selesai menampilkan Putaran atau tahap terakhirnya
- [ ] Pengguna hanya bisa melihat dan menghapus sesi miliknya sendiri
- [ ] Hapus permanen meminta konfirmasi, lalu menghapus Sesi Penggalian, Pohon Keputusan, Hasil Tahap, dan Blueprint
- [ ] Catatan Pemakaian tetap ada setelah sesi dihapus, tanpa isi Ide
- [ ] Tes: menghapus sesi menghapus semua data turunannya, tetapi Pemakaian tetap ada; Pengguna lain tidak bisa membuka atau menghapus sesi tersebut
