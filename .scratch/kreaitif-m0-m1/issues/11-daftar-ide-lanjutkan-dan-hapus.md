# 11: Daftar Ide, lanjutkan sesi, dan hapus permanen

**What to build:** Pengguna melihat daftar semua Ide beserta status sesinya. Ia bisa membuka kembali sesi yang belum selesai di posisi terakhirnya, membuka Blueprint yang sudah jadi, dan menghapus permanen sebuah Sesi Penggalian beserta semua datanya.

**Blocked by:** 04 (Ide menjadi Putaran pertama)

**Status:** done. Tabel Hasil Tahap dan Blueprint dibuat di tiket 08; keduanya wajib memakai `onDelete: "cascade"` ke Sesi Penggalian, dan tautan "Buka Blueprint" di daftar Ide ditambahkan di sana.

- [x] Daftar Ide menampilkan potongan Ide, status sesi, dan tanggal terakhir diubah, mulai dari yang terbaru
- [x] Membuka sesi yang belum selesai menampilkan Putaran atau tahap terakhirnya
- [x] Pengguna hanya bisa melihat dan menghapus sesi miliknya sendiri
- [x] Hapus permanen meminta konfirmasi, lalu menghapus Sesi Penggalian, Pohon Keputusan, Hasil Tahap, dan Blueprint
- [x] Catatan Pemakaian tetap ada setelah sesi dihapus, tanpa isi Ide
- [x] Tes: menghapus sesi menghapus semua data turunannya, tetapi Pemakaian tetap ada; Pengguna lain tidak bisa membuka atau menghapus sesi tersebut
