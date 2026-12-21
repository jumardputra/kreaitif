# 03: Deploy otomatis ke VPS

**What to build:** Setiap push ke `main` yang lolos tes otomatis ter-deploy ke VPS. Kreaitif bisa diakses lewat HTTPS di domain milik pemilik, PWA bisa dipasang dari domain tersebut, dan database di-backup setiap hari.

**Blocked by:** 02 (Login Google dan magic link)

**Status:** needs-info. Dibutuhkan: OS dan RAM VPS (minimal 2 GB), domain, dan akses SSH untuk deploy.

- [ ] Docker Compose produksi berisi tiga layanan: aplikasi, PostgreSQL, dan Caddy
- [ ] Caddy menyediakan HTTPS otomatis untuk domain
- [ ] GitHub Actions membangun image, mendorongnya ke GitHub Container Registry, lalu menjalankan pull dan restart di VPS lewat SSH, hanya kalau lint, typecheck, dan tes lolos
- [ ] Migrasi database berjalan otomatis saat container aplikasi mulai
- [ ] Rahasia disimpan di GitHub Secrets dan file environment di VPS, tidak pernah di repo
- [ ] Backup harian dengan `pg_dump`, retensi 7 hari, dan langkah restore yang terdokumentasi serta sudah dicoba sekali
- [ ] Login Google dan magic link berfungsi di domain produksi
