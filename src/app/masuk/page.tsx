import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAuth, googleTersedia } from "@/lib/auth";
import { FormMasuk } from "./form-masuk";

export const metadata: Metadata = {
  title: "Masuk",
};

export default function Masuk({ searchParams }: PageProps<"/masuk">) {
  return (
    <section className="mx-auto max-w-sm space-y-8 sm:pt-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Masuk ke Kreaitif</h1>
        <p className="text-muted">Tidak perlu membuat password.</p>
      </header>
      {/* Tinggi cadangan mencegah halaman melompat saat formulir dimuat. */}
      <Suspense fallback={<div className="h-32" aria-busy />}>
        <IsiMasuk searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function IsiMasuk({ searchParams }: Pick<PageProps<"/masuk">, "searchParams">) {
  // headers() dulu: menandai halaman ini dinamis sebelum instance login dibuat.
  const h = await headers();
  const sesi = await getAuth().api.getSession({ headers: h });
  if (sesi) redirect("/ide");

  const { galat } = await searchParams;
  return (
    <FormMasuk
      googleTersedia={googleTersedia()}
      galat={galat ? "Tautan masuk sudah kedaluwarsa atau sudah dipakai. Minta tautan baru." : null}
    />
  );
}
