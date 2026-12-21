# Spec: Kreaitif M0–M1 (Fondasi dan Inti)

Status: ready-for-agent

## Problem Statement

Seorang guru punya ide aplikasi untuk kelasnya, misalnya kuis interaktif atau absensi. Kalau ia langsung menulis ide itu ke AI app builder, hasilnya sering meleset. Penyebabnya, ide yang ditulis singkat penuh asumsi yang tidak diucapkan: siapa penggunanya, data apa yang disimpan, bagaimana alurnya, dan seperti apa tampilannya. AI mengisi kekosongan itu dengan tebakan. Guru tidak tahu pertanyaan apa yang harus ia jawab lebih dulu, dan tidak tahu bagaimana menyusun perintah yang lengkap dan terurut.

## Solution

Kreaitif adalah PWA tempat Pengguna mengetik Ide. Kreaitif lalu menjalankan Sesi Penggalian: pertanyaan diajukan per Putaran, masing-masing dengan jawaban rekomendasi yang bisa diterima dengan satu klik, sampai Pohon Keputusan tidak punya Keputusan terbuka. Setelah itu Kreaitif menyusun Glossary proyek, Spec, dan Tiket, lalu menggabungkannya menjadi Blueprint berupa satu prompt besar yang terurut. Pengguna tinggal menyalin Blueprint ke AI app builder pilihannya.

M0 menyiapkan fondasinya: aplikasi bisa diakses lewat HTTPS di VPS, bisa dipasang sebagai PWA, punya fitur login, dan otomatis ter-deploy setiap ada push ke `main`. M1 menghadirkan alur inti untuk Mode Awam dengan Target Eksekusi AI app builder.

## User Stories

### Akun dan akses (M0)

1. Sebagai Pengguna, saya ingin login dengan akun Google, supaya tidak perlu membuat password baru.
2. Sebagai Pengguna yang memakai akun belajar.id, saya ingin login Google tetap berfungsi, supaya akun sekolah saya bisa dipakai.
3. Sebagai Pengguna tanpa akun Google, saya ingin login lewat tautan yang dikirim ke email, supaya tetap bisa masuk tanpa password.
4. Sebagai Pengguna, saya ingin tetap login saat membuka aplikasi lagi di perangkat yang sama, supaya tidak perlu login berulang kali.
5. Sebagai Pengguna, saya ingin bisa logout, supaya akun saya aman di perangkat bersama, misalnya komputer di ruang guru.
6. Sebagai Pengguna yang belum login, saya ingin melihat halaman depan yang menjelaskan Kreaitif dengan bahasa sederhana, supaya saya paham manfaatnya sebelum mendaftar.

### PWA (M0)

7. Sebagai Pengguna di HP, saya ingin memasang Kreaitif ke layar utama, supaya bisa membukanya seperti aplikasi biasa.
8. Sebagai Pengguna, saya ingin aplikasi tetap terbuka saat sinyal hilang dan menampilkan pesan bahwa saya sedang offline, supaya saya tidak melihat halaman error browser.
9. Sebagai Pengguna, saya ingin tampilan yang nyaman di HP maupun laptop, supaya bisa dipakai di mana saja.

### Memulai Sesi Penggalian (M1)

10. Sebagai Pengguna, saya ingin mengetik Ide saya dengan bahasa sehari-hari, supaya tidak perlu tahu istilah teknis.
11. Sebagai Pengguna, saya ingin melihat contoh Ide yang baik di dekat kolom isian, supaya tahu seberapa detail saya perlu menulis.
12. Sebagai Pengguna, saya ingin melihat peringatan agar tidak memasukkan data pribadi siswa ke dalam Ide, supaya saya tidak melanggar privasi siswa.
13. Sebagai Pengguna, saya ingin Mode Awam terpilih secara otomatis, supaya saya tidak dibingungkan oleh pilihan teknis.
14. Sebagai Pengguna, saya ingin memilih AI app builder yang akan saya pakai (misalnya Claude, Google AI Studio, Lovable), supaya Blueprint disesuaikan dengan alat tersebut.
15. Sebagai Pengguna, saya ingin melihat perkiraan sisa kuota gratis sebelum memulai, supaya tahu masih bisa membuat berapa Blueprint bulan ini.

### Menjalani Putaran (M1)

16. Sebagai Pengguna, saya ingin melihat semua pertanyaan satu Putaran sekaligus dalam bentuk bernomor, supaya bisa menjawabnya sekaligus.
17. Sebagai Pengguna, saya ingin setiap pertanyaan menyertakan jawaban rekomendasi, supaya saya tidak harus berpikir dari nol.
18. Sebagai Pengguna, saya ingin menerima semua rekomendasi dalam satu Putaran dengan satu tombol, supaya prosesnya cepat.
19. Sebagai Pengguna, saya ingin memilih opsi lain atau mengetik jawaban sendiri untuk satu pertanyaan, supaya hasilnya sesuai keinginan saya.
20. Sebagai Pengguna, saya ingin penjelasan singkat mengapa sebuah pertanyaan penting, supaya saya paham dampak jawaban saya.
21. Sebagai Pengguna, saya ingin melihat progres sesi, berupa berapa Keputusan yang sudah terjawab dan perkiraan sisa Putaran, supaya tahu kapan prosesnya selesai.
22. Sebagai Pengguna, saya ingin pertanyaan di Putaran berikutnya menyesuaikan jawaban saya sebelumnya, supaya tidak ditanya hal yang sudah tidak relevan.
23. Sebagai Pengguna, saya ingin mengubah jawaban di Putaran sebelumnya, supaya bisa memperbaiki kesalahan.
24. Sebagai Pengguna, saya ingin melihat tanda bahwa AI sedang menyusun Putaran berikutnya, supaya tahu aplikasi tidak macet.
25. Sebagai Pengguna, saya ingin melanjutkan Sesi Penggalian yang belum selesai di lain waktu, supaya tidak harus menyelesaikannya sekali duduk.
26. Sebagai Pengguna, saya ingin sesi berhenti setelah batas Putaran tercapai, lalu sisa Keputusan diisi dengan rekomendasi dan saya diberi tahu Keputusan mana saja yang terisi otomatis, supaya sesi tidak berlarut-larut.
27. Sebagai Pengguna, saya ingin menekan "Sudah sesuai" untuk menutup Sesi Penggalian ketika tidak ada lagi Keputusan terbuka, supaya saya yang memegang kendali kapan proses lanjut.

### Tahap Glossary, Spec, dan Tiket (M1)

28. Sebagai Pengguna, saya ingin melihat ringkasan Keputusan sebelum Blueprint disusun, supaya bisa memastikan semuanya benar.
29. Sebagai Pengguna, saya ingin melihat hasil tahap Glossary proyek dan bisa mengoreksinya, supaya istilah di aplikasi saya tepat.
30. Sebagai Pengguna, saya ingin melihat hasil tahap Spec dan bisa mengoreksinya sebelum Tiket disusun, supaya kesalahan tidak terbawa ke tahap akhir.
31. Sebagai Pengguna, saya ingin menyuruh AI mengulang satu tahap, supaya bisa mendapat hasil yang lebih baik tanpa mengulang seluruh sesi.
32. Sebagai Pengguna, saya ingin semua hasil tahap ditulis dalam Bahasa Indonesia yang sederhana, supaya mudah saya pahami.

### Blueprint (M1)

33. Sebagai Pengguna, saya ingin menerima Blueprint berupa satu prompt besar yang terurut, supaya bisa langsung ditempel ke AI app builder.
34. Sebagai Pengguna, saya ingin menyalin Blueprint dengan satu tombol, supaya tidak perlu memblok teks yang panjang.
35. Sebagai Pengguna, saya ingin petunjuk singkat cara memakai Blueprint di AI app builder yang saya pilih, supaya tahu langkah selanjutnya.
36. Sebagai Pengguna, saya ingin Blueprint menyebutkan Tiket secara bertahap (mulai dari tampilan dasar, lalu fitur demi fitur), supaya AI app builder membangunnya sedikit demi sedikit dan hasilnya lebih stabil.
37. Sebagai Pengguna, saya ingin melihat daftar semua Ide dan Blueprint saya, supaya bisa membukanya kembali.
38. Sebagai Pengguna, saya ingin menghapus permanen sebuah Sesi Penggalian beserta Blueprint-nya, supaya data saya tidak tersimpan kalau saya tidak mau.

### Kuota dan biaya (M1)

39. Sebagai Pengguna, saya ingin mendapat kuota gratis setiap bulan, supaya bisa mencoba Kreaitif tanpa membayar.
40. Sebagai Pengguna, saya ingin diberi tahu dengan sopan ketika kuota habis, beserta tanggal kuota diisi ulang, supaya tidak bingung.
41. Sebagai pemilik Kreaitif, saya ingin setiap panggilan AI tercatat beserta model, jumlah token, dan biayanya, supaya bisa mengendalikan pengeluaran.
42. Sebagai pemilik Kreaitif, saya ingin panggilan AI ditolak sebelum dijalankan kalau kuota Pengguna sudah habis, supaya biaya tidak bocor.

### Operasional (M0)

43. Sebagai pemilik Kreaitif, saya ingin setiap push ke `main` otomatis ter-deploy ke VPS, supaya tidak perlu deploy manual.
44. Sebagai pemilik Kreaitif, saya ingin deploy dibatalkan kalau tes gagal, supaya kode rusak tidak sampai ke Pengguna.
45. Sebagai pemilik Kreaitif, saya ingin HTTPS aktif otomatis untuk domain saya, supaya PWA bisa dipasang dan data Pengguna aman.
46. Sebagai pemilik Kreaitif, saya ingin database di-backup otomatis setiap hari, supaya data tidak hilang kalau VPS bermasalah.
47. Sebagai pemilik Kreaitif, saya ingin semua rahasia (API key, kunci OAuth) disimpan di luar repo, supaya tidak bocor saat repo dibagikan.
48. Sebagai pemilik Kreaitif, saya ingin model AI untuk setiap tahap bisa diganti lewat konfigurasi tanpa mengubah kode, supaya mudah bereksperimen dengan biaya dan kualitas.
49. Sebagai pemilik Kreaitif, saya ingin halaman "Tentang" mencantumkan atribusi lisensi MIT untuk metodologi yang diadaptasi dari skill Matt Pocock, supaya kewajiban lisensi terpenuhi.

## Implementation Decisions

### Stack dan deployment

- Satu aplikasi Next.js (App Router, TypeScript) untuk antarmuka sekaligus server. Data disimpan di PostgreSQL lewat Drizzle ORM.
- Login memakai Better Auth (ADR-0003) dengan provider Google dan email magic link. Sesi login disimpan di database.
- PWA memakai Serwist: manifest, ikon, halaman offline, dan aplikasi bisa dipasang. Di M1, cache offline baru mencakup kerangka aplikasi. Membaca Blueprint dan mengirim jawaban saat offline masuk M2.
- Deploy memakai Docker Compose dengan tiga layanan: aplikasi, PostgreSQL, dan Caddy (reverse proxy dengan HTTPS otomatis).
- GitHub Actions menjalankan lint, typecheck, dan tes, lalu membangun image, mendorongnya ke GitHub Container Registry, dan menjalankan pull serta restart di VPS lewat SSH. Migrasi database berjalan otomatis saat container aplikasi mulai.
- Backup harian memakai `pg_dump` terjadwal, dengan retensi 7 hari di VPS.
- Rahasia disimpan di file environment di VPS dan di GitHub Secrets, tidak pernah di repo.

### Modul-modul

**Mesin Penggalian** adalah modul inti dan satu-satunya tempat logika Sesi Penggalian. Antarmukanya kecil:
- `mulaiSesi(pengguna, ide, mode, targetEksekusi)` membuat Sesi Penggalian dan menghasilkan Putaran pertama.
- `kirimJawaban(sesi, jawaban[])` mencatat Keputusan, memperbarui Pohon Keputusan, lalu menghasilkan Putaran berikutnya atau menyatakan Pohon Keputusan selesai.
- `ubahJawaban(sesi, keputusan, jawaban)` mengubah Keputusan lama dan membuka kembali Keputusan yang bergantung padanya.
- `tutupPenggalian(sesi)` dipanggil saat Pengguna menekan "Sudah sesuai" dan memindahkan sesi ke tahap Glossary.
- `jalankanTahap(sesi)` dan `koreksiTahap(sesi, tahap, isiBaru)` menjalankan atau mengoreksi tahap Glossary, Spec, dan Tiket.
- `ambilBlueprint(sesi)` mengembalikan Blueprint akhir.

Mesin Penggalian tidak memanggil provider AI secara langsung. Ia menerima **Port Model** sebagai dependensi.

**Port Model** adalah adapter tipis di atas Vercel AI SDK. Ia memilih model berdasarkan tahap sesuai konfigurasi, memanggilnya lewat OpenRouter dengan structured output, memvalidasi hasil dengan skema Zod, dan meminta ulang sekali kalau validasi gagal. Ia juga mencatat Pemakaian (model, token masuk, token keluar, dan biaya) untuk setiap panggilan.

**Penjaga Kuota** dipanggil sebelum setiap panggilan Port Model. Ia menolak panggilan kalau Pemakaian Pengguna bulan ini sudah melewati batas kuota gratis. Batas kuota disimpan sebagai nilai biaya (bukan jumlah Blueprint) dan diatur lewat konfigurasi. Kepada Pengguna, kuota ditampilkan sebagai perkiraan jumlah Blueprint, dihitung dari rata-rata biaya per Blueprint.

**Pustaka Prompt** berisi prompt sistem untuk setiap tahap (Penggalian, Glossary, Spec, Tiket) dan perakit Blueprint untuk Target Eksekusi app builder. Prompt diadaptasi dari skill `grilling`, `domain-modeling`, `to-spec`, dan `to-tickets` (lisensi MIT), lalu disesuaikan untuk Mode Awam dan Bahasa Indonesia.

**Antarmuka** berisi halaman depan, login, daftar Ide, layar Putaran, layar hasil tahap, layar Blueprint, dan halaman Tentang. Antarmuka hanya berbicara dengan Mesin Penggalian lewat server actions.

### Bentuk Pohon Keputusan (ADR-0002)

Pohon Keputusan disimpan sebagai data terstruktur, bukan transkrip percakapan. Setiap Keputusan berisi:
- id dan judul singkat
- teks pertanyaan dan alasan mengapa pertanyaan itu penting
- daftar opsi beserta satu opsi rekomendasi
- prasyarat, yaitu id Keputusan lain yang harus terjawab lebih dulu
- status: `terbuka`, `terjawab`, atau `otomatis` (diisi rekomendasi karena batas Putaran tercapai)
- jawaban dan nomor Putaran tempat Keputusan itu dijawab

Sebuah Putaran adalah semua Keputusan berstatus `terbuka` yang semua prasyaratnya sudah `terjawab`. Setelah setiap jawaban, AI boleh menambah Keputusan baru ke pohon, tetapi tidak boleh mengubah Keputusan yang sudah `terjawab`. Batas Putaran untuk Mode Awam adalah 6.

### Tahap dan status sesi

Status Sesi Penggalian berjalan berurutan: `penggalian` → `glossary` → `spec` → `tiket` → `selesai`. Hasil setiap tahap disimpan sebagai Hasil Tahap dalam format Markdown. Tahap berikutnya hanya membaca Pohon Keputusan dan Hasil Tahap sebelumnya, tidak pernah transkrip. Kalau Pengguna mengoreksi satu tahap, Hasil Tahap sesudahnya ditandai usang dan harus dijalankan ulang.

### Skema data

Entitas utamanya: Pengguna (dari Better Auth), Sesi Penggalian (Ide, Mode, Target Eksekusi, status, nomor Putaran terakhir), Pohon Keputusan (JSON milik sesi), Hasil Tahap (sesi, tahap, isi, usang atau tidak), dan Pemakaian (pengguna, sesi, tahap, model, token, biaya, waktu). Menghapus sesi juga menghapus Pohon Keputusan, Hasil Tahap, dan Blueprint-nya. Catatan Pemakaian tetap disimpan tanpa isi Ide.

### Batas M1

Hanya Mode Awam dan Target Eksekusi AI app builder. Pilihan app builder hanya mengubah petunjuk pemakaian dan penyesuaian kecil pada prompt akhir.

## Testing Decisions

- Tes yang baik menguji perilaku yang terlihat dari luar modul, bukan detail implementasinya. Contohnya: "setelah semua Keputusan terjawab, sesi bisa ditutup" atau "Keputusan yang prasyaratnya belum terjawab tidak muncul di Putaran". Bentuk prompt atau struktur tabel internal tidak diuji.
- **Seam utama adalah antarmuka Mesin Penggalian.** Hampir semua tes berjalan di sini dengan Port Model palsu, yaitu model tiruan yang mengembalikan structured output tertulis (memakai mock language model dari AI SDK), dan PostgreSQL: PostgreSQL asli di CI, PGlite di memori di komputer pengembang supaya tes tidak butuh Docker. Skenario yang dicakup:
  - Putaran hanya berisi Keputusan yang prasyaratnya sudah terjawab.
  - Mengubah jawaban lama membuka kembali Keputusan yang bergantung padanya.
  - Batas Putaran tercapai, lalu sisa Keputusan menjadi `otomatis` dan ditandai.
  - Output AI yang tidak valid diminta ulang sekali, lalu gagal dengan pesan yang jelas.
  - Koreksi tahap Spec menandai Hasil Tahap Tiket sebagai usang.
  - Kuota habis menolak panggilan sebelum Port Model dipanggil.
  - Menghapus sesi menghapus semua data turunannya, tetapi Pemakaian tetap ada.
- Penjaga Kuota diuji lewat seam Mesin Penggalian, bukan sendiri-sendiri.
- Satu tes end-to-end dengan Playwright untuk alur bahagia: login (dengan provider tes) → ketik Ide → terima rekomendasi beberapa Putaran → Blueprint tampil → tombol salin berfungsi. Port Model palsu juga dipakai di sini.
- Kualitas prompt tidak diuji di CI. Kualitas prompt diperiksa manual dengan sekumpulan Ide contoh dari guru sebelum pilot.
- Belum ada tes sebelumnya di repo ini (prior art). Pola di atas menjadi acuan untuk milestone berikutnya.

## Out of Scope

- Mode Developer, Target Eksekusi AI coding tool, unduh .zip, dan BYOK (M3).
- Template Ide, tautan publik, membaca Blueprint dan mengirim jawaban saat offline, serta panel admin (M2). Di M1, konfigurasi model dan kuota diatur lewat file environment.
- Pembayaran dan pembelian Kredit (M4).
- Antarmuka dalam bahasa selain Bahasa Indonesia.
- Menjalankan atau meng-host kode aplikasi Pengguna (ADR-0001).

## Further Notes

- Spesifikasi VPS (OS, RAM) dan domain belum diketahui. Kebutuhan minimumnya 2 GB RAM. Tiket deploy di M0 memerlukan informasi ini.
- Repo belum memakai git. `git init` dan pembuatan repo GitHub adalah langkah pertama M0.
- Uji Pustaka Prompt dengan 10–15 Ide nyata dari guru (misalnya kuis pecahan kelas 5 atau absensi ekstrakurikuler) sebelum M2, untuk menyetel batas Putaran dan kualitas Blueprint.
