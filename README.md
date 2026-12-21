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

Butuh Docker Desktop.

```bash
npm run db:up        # PostgreSQL di port 5432 (database kreaitif dan kreaitif_test)
npm run db:migrate   # membuat tabel
npm run dev
```

Tanpa `EMAIL_SERVER`, tautan masuk muncul di terminal `npm run dev`. Tombol Google hanya tampil kalau `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` diisi.
