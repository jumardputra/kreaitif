# 05: Menjawab Putaran sampai Penggalian ditutup

**What to build:** Pengguna menjawab setiap Putaran, dengan memilih opsi, mengetik jawaban sendiri, atau menerima semua rekomendasi dengan satu tombol. Pertanyaan berikutnya menyesuaikan jawaban sebelumnya. Pengguna melihat progres sesi, dan ketika tidak ada Keputusan terbuka, ia melihat ringkasan Keputusan lalu menekan "Sudah sesuai" untuk menutup Penggalian.

**Blocked by:** 04 (Ide menjadi Putaran pertama)

**Status:** done

- [x] `kirimJawaban(sesi, jawaban[])` mencatat Keputusan, menerima Keputusan baru dari AI, lalu mengembalikan Putaran berikutnya atau menyatakan Pohon Keputusan selesai
- [x] AI boleh menambah Keputusan baru, tetapi tidak boleh mengubah Keputusan yang sudah `terjawab` (perubahan seperti itu ditolak oleh Mesin Penggalian)
- [x] Tombol "Terima semua rekomendasi" untuk satu Putaran
- [x] Opsi lain atau jawaban teks bebas untuk setiap pertanyaan
- [x] Progres tampil: jumlah Keputusan terjawab dan perkiraan sisa Putaran
- [x] Ringkasan Keputusan tampil ketika tidak ada Keputusan terbuka
- [x] `tutupPenggalian(sesi)` hanya berhasil kalau tidak ada Keputusan terbuka, lalu memindahkan status sesi ke `glossary`
- [x] Tes: Keputusan yang prasyaratnya belum terjawab tidak muncul di Putaran; sesi bisa ditutup hanya setelah semua Keputusan terjawab; perubahan AI pada Keputusan `terjawab` ditolak
