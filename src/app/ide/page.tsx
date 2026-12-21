import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { wajibMasuk } from "@/lib/pengguna";
import { getMesinPenggalian } from "@/penggalian";
import { hapusSesiAction } from "./actions";
import { TombolHapus } from "./tombol-hapus";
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
  const user = await wajibMasuk();
  const daftar = await getMesinPenggalian().daftarSesi({ userId: user.id });

  return (
    <section className="space-y-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">Ide Saya</h1>
          <p className="text-muted">
            Masuk sebagai
            <span className="block wrap-anywhere text-foreground">{user.name || user.email}</span>
          </p>
        </div>
        <TombolKeluar />
      </header>
      <Link href="/ide/baru" className="tombol-utama inline-flex px-6">
        Tulis Ide baru
      </Link>
      {daftar.length === 0 ? (
        <div className="space-y-2 rounded-md border border-dashed border-line px-6 py-10 text-center">
          <p className="font-medium">Belum ada Ide</p>
          <p className="mx-auto max-w-[48ch] text-muted">
            Tulis Ide pertama Anda. Kreaitif akan menanyakan beberapa hal lalu menyusun petunjuk
            untuk AI pembuat aplikasi.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line">
          {daftar.map((s) => (
            <li key={s.id} className="flex items-center gap-2 pr-2">
              <Link
                href={`/ide/${s.id}`}
                className="block min-w-0 flex-1 space-y-1 px-4 py-3 hover:bg-accent-soft focus-visible:bg-accent-soft"
              >
                <span className="line-clamp-2 block font-medium">{s.ide}</span>
                <span className="block text-sm text-muted">
                  <span className="font-medium text-accent">{labelStatus(s)}</span> · Diubah{" "}
                  {s.updatedAt.toLocaleDateString("id-ID", { dateStyle: "long" })}
                </span>
              </Link>
              <TombolHapus ide={s.ide} action={hapusSesiAction.bind(null, s.id)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function labelStatus({ status, putaranTerakhir }: { status: string; putaranTerakhir: number }) {
  if (status === "penggalian") return `Tanya-jawab, Putaran ${putaranTerakhir}`;
  if (status === "selesai") return "Blueprint siap";
  return "Menyusun rencana aplikasi";
}
