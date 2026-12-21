# 02: Login Google dan magic link

**What to build:** Pengguna bisa login dengan akun Google (termasuk akun belajar.id) atau lewat tautan yang dikirim ke email. Login tetap aktif saat aplikasi dibuka lagi di perangkat yang sama, dan Pengguna bisa logout. Halaman aplikasi yang membutuhkan login mengarahkan Pengguna yang belum login ke halaman login.

**Blocked by:** 01 (Kerangka aplikasi dan CI)

**Status:** ready-for-agent

- [ ] PostgreSQL untuk pengembangan berjalan lewat Docker Compose
- [ ] Drizzle ORM dengan migrasi; tabel Pengguna dan sesi login dari Auth.js
- [ ] Login Google berfungsi
- [ ] Login magic link lewat email berfungsi (pengirim email bisa dikonfigurasi lewat environment)
- [ ] Sesi login disimpan di database dan bertahan setelah browser ditutup
- [ ] Logout menghapus sesi login
- [ ] Halaman yang dilindungi mengarahkan Pengguna yang belum login ke halaman login
- [ ] Tes dijalankan dengan PostgreSQL asli di Docker, baik lokal maupun di CI
