# 02: Login Google dan magic link

**What to build:** Pengguna bisa login dengan akun Google (termasuk akun belajar.id) atau lewat tautan yang dikirim ke email. Login tetap aktif saat aplikasi dibuka lagi di perangkat yang sama, dan Pengguna bisa logout. Halaman aplikasi yang membutuhkan login mengarahkan Pengguna yang belum login ke halaman login.

**Blocked by:** 01 (Kerangka aplikasi dan CI)

**Status:** needs-info. Kode selesai; tersisa uji login Google (butuh Client ID/Secret OAuth) dan uji lokal dengan Docker.

- [ ] PostgreSQL untuk pengembangan berjalan lewat Docker Compose (file sudah ada; belum dicoba karena Docker belum terpasang)
- [x] Drizzle ORM dengan migrasi; tabel Pengguna dan sesi login dari Better Auth (ADR-0003)
- [ ] Login Google berfungsi (kode siap; belum dicoba tanpa kredensial OAuth)
- [x] Login magic link lewat email berfungsi (pengirim email bisa dikonfigurasi lewat environment)
- [x] Sesi login disimpan di database dan bertahan setelah browser ditutup
- [x] Logout menghapus sesi login
- [x] Halaman yang dilindungi mengarahkan Pengguna yang belum login ke halaman login
- [ ] Tes dijalankan dengan PostgreSQL asli di Docker, baik lokal maupun di CI (CI lolos dengan PostgreSQL 17; lokal belum karena Docker belum terpasang)
