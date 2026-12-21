import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { wajibMasuk } from "@/lib/pengguna";
import { getMesinPenggalian } from "@/penggalian";

export const metadata: Metadata = {
  title: "Sesi Penggalian",
};

export default function HalamanSesi({ params }: PageProps<"/ide/[id]">) {
  return (
    <Suspense fallback={<div className="h-96" aria-busy />}>
      <IsiSesi params={params} />
    </Suspense>
  );
}

async function IsiSesi({ params }: { params: PageProps<"/ide/[id]">["params"] }) {
  const user = await wajibMasuk();
  const { id } = await params;
  const data = await getMesinPenggalian().ambilSesi({ userId: user.id, sesiId: id });
  if (!data) notFound();
  const { sesi, putaran, target } = data;

  return (
    <section className="space-y-10">
      <header className="space-y-4">
        <Link href="/ide" className="text-sm text-muted underline-offset-4 hover:underline">
          ← Ide Saya
        </Link>
        <div className="space-y-2">
          <p className="text-sm font-medium text-accent">
            Putaran {putaran.nomor}
            {target && <span className="text-muted"> · untuk {target.nama}</span>}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Beberapa pertanyaan dulu</h1>
          <p className="max-w-[60ch] text-muted">
            Jawaban Anda menentukan isi aplikasinya. Tiap pertanyaan sudah punya jawaban yang kami
            sarankan; pakai saja kalau Anda ragu.
          </p>
        </div>
        <details className="rounded-md border border-line px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium">Ide Anda</summary>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-foreground/80">{sesi.ide}</p>
        </details>
      </header>

      <ol className="space-y-8">
        {putaran.keputusan.map((k, i) => (
          <li key={k.id}>
            <fieldset className="space-y-4 rounded-md border border-line p-5">
              <legend className="sr-only">{k.pertanyaan}</legend>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted">
                  Pertanyaan {i + 1} · {k.judul}
                </p>
                <p className="text-lg font-medium leading-snug" aria-hidden>
                  {k.pertanyaan}
                </p>
                <p className="text-sm leading-relaxed text-muted">{k.alasan}</p>
              </div>
              <div className="space-y-2">
                {k.opsi.map((o) => {
                  const disarankan = o.label === k.rekomendasi;
                  return (
                    <label
                      key={o.label}
                      className="flex cursor-pointer gap-3 rounded-md border border-line p-3 has-checked:border-accent has-checked:bg-accent-soft"
                    >
                      <input
                        type="radio"
                        name={k.id}
                        value={o.label}
                        defaultChecked={disarankan}
                        className="mt-1 size-4 shrink-0"
                      />
                      <span className="space-y-0.5">
                        <span className="block font-medium">
                          {o.label}
                          {disarankan && (
                            <span className="ml-2 rounded-sm bg-accent-soft px-1.5 py-0.5 text-xs font-medium text-accent">
                              Disarankan
                            </span>
                          )}
                        </span>
                        <span className="block text-sm leading-snug text-muted">{o.penjelasan}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>

      <p className="rounded-md bg-accent-soft px-4 py-3 text-sm leading-relaxed">
        Menyimpan jawaban dan melanjutkan ke Putaran berikutnya sedang dibangun.
      </p>
    </section>
  );
}
