import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAuth } from "@/lib/auth";
import { TombolKeluar } from "./tombol-keluar";

export const metadata: Metadata = {
  title: "Ide Saya",
};

export default function IdeSaya() {
  return (
    <Suspense>
      <IsiIdeSaya />
    </Suspense>
  );
}

async function IsiIdeSaya() {
  // headers() dulu: menandai halaman ini dinamis sebelum instance login dibuat.
  const h = await headers();
  const sesi = await getAuth().api.getSession({ headers: h });
  if (!sesi) redirect("/masuk");

  return (
    <section className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Ide Saya</h1>
          <p className="text-muted">Masuk sebagai {sesi.user.name || sesi.user.email}</p>
        </div>
        <TombolKeluar />
      </header>
      <p className="rounded-md border border-dashed border-line p-6 text-muted">
        Belum ada Ide. Fitur menulis Ide dan Sesi Penggalian sedang dibangun.
      </p>
    </section>
  );
}
