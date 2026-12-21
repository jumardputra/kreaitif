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

GitHub Actions menjalankan keempat pemeriksaan ini beserta build untuk setiap push.

## Ikon

Ikon PWA di `public/icons/` dibuat dari skrip: `node scripts/generate-icons.mjs`.
