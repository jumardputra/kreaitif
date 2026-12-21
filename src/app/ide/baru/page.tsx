import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { wajibMasuk } from "@/lib/pengguna";
import { getMesinPenggalian } from "@/penggalian";
import { FormIde } from "./form-ide";

export const metadata: Metadata = {
  title: "Tulis Ide",
};

export default function TulisIde() {
  return (
    <section className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Tulis Ide Anda
        </h1>
        <p className="max-w-[60ch] text-muted">
          Ceritakan aplikasi yang Anda bayangkan dengan bahasa sehari-hari.
          Setelah itu Kreaitif akan mengajukan beberapa pertanyaan untuk
          melengkapinya.
        </p>
      </header>
      <Suspense fallback={<div className="h-96" aria-busy />}>
        <Isi />
      </Suspense>
    </section>
  );
}

async function Isi() {
  const user = await wajibMasuk();
  const kuota = await getMesinPenggalian().sisaKuota({ userId: user.id });
  if (kuota.habis) {
    return (
      <div className="max-w-[60ch] space-y-4 rounded-md border border-line p-6">
        <h2 className="text-lg font-semibold">
          Kuota gratis bulan ini sudah habis
        </h2>
        <p className="leading-relaxed text-muted">
          Kuota terisi lagi pada {kuota.isiUlang}. Ide dan Blueprint yang sudah
          Anda buat tetap tersimpan dan bisa dibuka kapan saja.
        </p>
        <Link href="/ide" className="tombol-garis inline-flex">
          Kembali ke Ide Saya
        </Link>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted">
        Sisa kuota gratis bulan ini: cukup untuk sekitar{" "}
        <strong className="font-semibold text-foreground">
          {kuota.perkiraanBlueprint} Blueprint
        </strong>
        . Terisi lagi pada {kuota.isiUlang}.
      </p>
      <FormIde />
    </div>
  );
}
