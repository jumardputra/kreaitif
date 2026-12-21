import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sedang offline",
};

export default function Offline() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Anda sedang offline</h1>
      <p className="text-muted">
        Kreaitif belum bisa memuat halaman ini karena koneksi internet terputus. Periksa sinyal
        atau Wi-Fi Anda, lalu muat ulang halaman.
      </p>
    </section>
  );
}
