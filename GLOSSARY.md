# Kreaitif

Kreaitif membantu orang mengubah ide aplikasi (website, aplikasi mobile, dan lainnya) menjadi rencana kerja yang cukup jelas untuk dieksekusi oleh AI.

## Language

**Pengguna**:
Orang yang memakai Kreaitif untuk mematangkan Ide mereka. Bisa orang non-teknis (misalnya guru) maupun developer.
_Avoid_: user, klien, member

**Ide**:
Teks mentah yang diketik Pengguna untuk menggambarkan aplikasi yang ingin dibuat, sebelum diperjelas.
_Avoid_: prompt, request, permintaan

**Sesi Penggalian**:
Proses tanya-jawab bertahap atas satu Ide. Pertanyaan diajukan per putaran, masing-masing dengan jawaban rekomendasi, sampai tidak ada Keputusan yang tersisa.
_Avoid_: chat, wawancara, verifikasi

**Putaran**:
Satu kelompok pertanyaan bernomor dalam Sesi Penggalian yang semuanya bisa dijawab tanpa menunggu jawaban pertanyaan lain.
_Avoid_: step, langkah

**Keputusan**:
Satu pertanyaan dalam Sesi Penggalian beserta jawaban yang dipilih Pengguna.
_Avoid_: jawaban, pilihan

**Pohon Keputusan**:
Seluruh Keputusan dalam satu Sesi Penggalian, baik yang sudah terjawab maupun yang masih terbuka, beserta keterkaitan di antaranya. Sesi selesai ketika tidak ada Keputusan terbuka.
_Avoid_: riwayat chat, transkrip

**Blueprint**:
Hasil akhir Sesi Penggalian: spec, glossary proyek, dan daftar Tiket yang siap diberikan ke AI.
_Avoid_: dokumen, output, prompt pack

**Hasil Tahap**:
Hasil satu tahap penyusunan Blueprint (daftar istilah, rancangan aplikasi, atau langkah pembuatan) yang dibaca Pengguna sebelum tahap berikutnya berjalan.
_Avoid_: output, draf

**Tiket**:
Satu unit kerja dalam Blueprint, lengkap dengan perintah yang siap dieksekusi oleh AI coding tool.
_Avoid_: task, issue, prompt

**Target Eksekusi**:
Tempat Pengguna akan menjalankan Blueprint: AI app builder (misalnya Claude Artifacts, Google AI Studio, Lovable) atau AI coding tool (misalnya Claude Code, Cursor). Bentuk Blueprint mengikuti Target Eksekusi.
_Avoid_: platform, tujuan

**Mode**:
Tingkat bahasa Sesi Penggalian yang dipilih Pengguna: **Awam** (bahasa sehari-hari, keputusan teknis diambil dari rekomendasi) atau **Developer** (pertanyaan teknis diajukan).
_Avoid_: level, profil

**Template Ide**:
Titik awal Ide yang sudah membawa sebagian Keputusan, misalnya untuk kuis online atau absensi kelas, sehingga Sesi Penggalian lebih pendek.
_Avoid_: preset, contoh

**Kredit**:
Satuan saldo yang dipakai Pengguna untuk membayar pemakaian AI di Kreaitif. Pengguna yang memakai API key sendiri tidak memakai Kredit.
_Avoid_: token, poin, saldo

**Kuota**:
Batas pemakaian AI gratis setiap Pengguna dalam satu bulan kalender, ditampilkan sebagai perkiraan jumlah Blueprint. Terisi lagi setiap tanggal 1. Berbeda dari Kredit, yang dibeli.
_Avoid_: jatah, limit

**Pemakaian**:
Catatan satu panggilan AI atas nama Pengguna: tahap, model, jumlah token, dan biayanya. Kredit dan kuota dihitung dari Pemakaian.
_Avoid_: log, usage, transaksi

## Relationships

- Satu **Ide** memiliki tepat satu **Sesi Penggalian**
- Sebuah **Sesi Penggalian** terdiri dari satu atau lebih **Putaran**; setiap **Putaran** menghasilkan satu atau lebih **Keputusan**
- Sebuah **Sesi Penggalian** yang selesai menghasilkan satu **Blueprint**
- Sebuah **Blueprint** berisi satu atau lebih **Tiket**
- Setiap **Sesi Penggalian** punya satu **Mode** dan satu **Target Eksekusi**, dipilih di awal
- Sebuah **Ide** boleh dimulai dari satu **Template Ide**
- Setiap **Putaran** yang dijalankan dengan API key Kreaitif mengurangi **Kredit** Pengguna
- **Pemakaian** satu bulan kalender mengurangi **Kuota** Pengguna; panggilan AI ditolak kalau Kuota habis

## Flagged ambiguities

- "verifikasi" sempat dipakai untuk proses tanya-jawab. Istilah resminya **Sesi Penggalian**, karena prosesnya menggali keinginan Pengguna, bukan memeriksa benar-salah.
- "perintah" sempat dipakai untuk hasil akhir. Hasil akhir adalah **Blueprint**; perintah untuk AI ada di dalam setiap **Tiket**.
