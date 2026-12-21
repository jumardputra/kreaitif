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
    <section className="space-y-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">Ide Saya</h1>
          <p className="text-muted">
            Masuk sebagai
            <span className="block wrap-anywhere text-foreground">{sesi.user.name || sesi.user.email}</span>
          </p>
        </div>
        <TombolKeluar />
      </header>
      <div className="space-y-2 rounded-md border border-dashed border-line px-6 py-10 text-center">
        <p className="font-medium">Belum ada Ide</p>
        <p className="mx-auto max-w-[48ch] text-muted">
          Fitur menulis Ide dan Sesi Penggalian sedang dibangun.
        </p>
      </div>
    </section>
  );
}
