# Better Auth untuk login, bukan Auth.js

Login Pengguna (Google dan magic link email) memakai Better Auth dengan adapter Drizzle, dan sesi login disimpan di PostgreSQL. Rencana awal memakai Auth.js. Namun per Desember 2026, versi Auth.js untuk App Router (next-auth v5) masih beta sejak lama dan sudah berbulan-bulan tidak dirilis ulang, sementara Better Auth stabil dan aktif dirawat. Login sulit diganti setelah ada Pengguna, jadi kami memilih library yang stabil sejak awal.

## Considered Options

- **Auth.js (next-auth v5 beta)**: ditolak karena statusnya masih beta dan pengembangannya berhenti. Versi stabilnya (v4) dibuat untuk Next.js versi lama.
