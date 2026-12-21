# Kreaitif

PWA yang membantu Pengguna mengubah Ide aplikasi menjadi Blueprint yang siap dijalankan oleh AI. Istilah-istilahnya ada di [GLOSSARY.md](GLOSSARY.md), keputusan arsitektur di [docs/adr/](docs/adr/), dan spec serta tiket di [.scratch/](.scratch/).

## Menjalankan secara lokal

Butuh Node.js 24.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Service worker (PWA dan halaman offline) hanya aktif di build produksi:

```bash
npm run build && npm start
```

## Pemeriksaan

```bash
npm run lint
npm run typecheck
npm test
```

GitHub Actions menjalankan pemeriksaan ini beserta build untuk setiap push.

## Ikon

Ikon PWA di `public/icons/` dibuat dari skrip: `node scripts/generate-icons.mjs`.

## Database dan login

Pilih salah satu cara menjalankan database:

**Tanpa Docker (paling mudah).** Buka dua terminal:

```bash
npm run db:lite      # terminal 1: database PGlite di port 5432, biarkan terbuka
npm run dev          # terminal 2
```

**Dengan Docker Desktop** (sama seperti server produksi):

```bash
npm run db:up
npm run db:migrate
npm run dev
```

Kalau database belum jalan, `npm run dev` menampilkan petunjuknya di terminal.
Tanpa `EMAIL_SERVER`, tautan masuk muncul di terminal `npm run dev`. Tombol Google hanya tampil kalau `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` diisi.

`npm test` tidak butuh database yang sedang jalan: tes membuat PGlite sendiri di memori, kecuali `TEST_DATABASE_URL` diisi (seperti di CI).
