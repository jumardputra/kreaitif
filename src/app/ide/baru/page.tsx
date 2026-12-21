import type { Metadata } from "next";
import { Suspense } from "react";
import { wajibMasuk } from "@/lib/pengguna";
import { FormIde } from "./form-ide";

export const metadata: Metadata = {
  title: "Tulis Ide",
};

export default function TulisIde() {
  return (
    <section className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Tulis Ide Anda</h1>
        <p className="max-w-[60ch] text-muted">
          Ceritakan aplikasi yang Anda bayangkan dengan bahasa sehari-hari. Setelah itu Kreaitif
          akan mengajukan beberapa pertanyaan untuk melengkapinya.
        </p>
      </header>
      <Suspense fallback={<div className="h-96" aria-busy />}>
        <Isi />
      </Suspense>
    </section>
  );
}

async function Isi() {
  await wajibMasuk();
  return <FormIde />;
}
