# 01: Kerangka aplikasi dan CI

**What to build:** Pengunjung membuka Kreaitif di browser dan melihat halaman depan yang menjelaskan Kreaitif dengan bahasa sederhana, serta halaman Tentang. Di HP, aplikasi bisa dipasang ke layar utama. Saat sinyal hilang, yang tampil adalah halaman offline milik Kreaitif, bukan halaman error browser. Setiap push ke GitHub menjalankan pemeriksaan otomatis.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Repo memakai git, dengan `.gitignore` yang mengecualikan file environment dan rahasia
- [x] Aplikasi Next.js (App Router, TypeScript, Tailwind) berjalan di localhost
- [x] Halaman depan berbahasa Indonesia menjelaskan alur Ide → Sesi Penggalian → Blueprint
- [x] Halaman Tentang mencantumkan atribusi lisensi MIT untuk metodologi yang diadaptasi dari skill Matt Pocock (Copyright (c) 2026 Matt Pocock)
- [x] PWA (Serwist): manifest, ikon, aplikasi bisa dipasang, dan halaman offline tampil saat jaringan mati
- [x] Tampilan nyaman di lebar HP (360px) maupun laptop
- [x] GitHub Actions menjalankan lint, typecheck, dan tes untuk setiap push dan pull request
- [x] Ada contoh file environment yang mendaftar semua variabel yang dibutuhkan, tanpa nilai rahasia
