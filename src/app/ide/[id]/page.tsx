import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { wajibMasuk } from "@/lib/pengguna";
import { getMesinPenggalian } from "@/penggalian";
import { BATAS_PUTARAN } from "@/penggalian/batas";
import { turunan, type Keputusan, type PohonKeputusan } from "@/penggalian/pohon";
import { kirimJawabanAction, tutupPenggalianAction, ubahJawabanAction } from "./actions";
import { FormPutaran } from "./form-putaran";
import { FormUbah } from "./form-ubah";
import { BagianTahap } from "./bagian-tahap";
import { TombolSudahSesuai } from "./tombol-sudah-sesuai";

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
  const { sesi, putaran, progres, hasil, target } = data;

  const terjawab = sesi.pohon.keputusan.filter((k) => k.status !== "terbuka");
  const ditutup = sesi.status !== "penggalian";
  const menunggu = !ditutup && putaran.keputusan.length === 0;
  const selesai = sesi.status === "selesai";
  const jumlahOtomatis = terjawab.filter((k) => k.status === "otomatis").length;

  return (
    <section className="space-y-10">
      <header className="space-y-4">
        <Link href="/ide" className="text-sm text-muted underline-offset-4 hover:underline">
          ← Ide Saya
        </Link>
        <div className="space-y-2">
          <p className="text-sm font-medium text-accent">
            {selesai
              ? "Blueprint siap"
              : ditutup
                ? "Menyusun rencana aplikasi"
                : menunggu
                  ? "Tanya-jawab selesai"
                  : `Putaran ${putaran.nomor}`}
            {target && <span className="text-muted"> · untuk {target.nama}</span>}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {selesai
              ? "Blueprint Anda sudah jadi"
              : ditutup
                ? "Rencana aplikasi Anda"
                : menunggu
                ? "Periksa jawaban Anda"
                : "Beberapa pertanyaan dulu"}
          </h1>
          <p className="max-w-[60ch] text-muted">
            {selesai
              ? "Salin Blueprint di bawah, lalu tempel ke AI pembuat aplikasi. Ikuti petunjuknya langkah demi langkah."
              : ditutup
                ? "Kreaitif menyusun rencananya dalam tiga tahap. Baca hasil tiap tahap sebelum lanjut ke tahap berikutnya."
                : menunggu
                ? "Semua pertanyaan sudah terjawab. Kalau ringkasan di bawah sudah sesuai, Kreaitif akan mulai menyusun rencana aplikasinya."
                : "Jawaban Anda menentukan isi aplikasinya. Tiap pertanyaan sudah punya jawaban yang kami sarankan; pakai saja kalau Anda ragu."}
          </p>
        </div>
        {!ditutup && !menunggu && <Progres {...progres} />}
        <details className="rounded-md border border-line px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium">Ide Anda</summary>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-foreground/80">{sesi.ide}</p>
        </details>
      </header>

      {ditutup ? (
        <>
          <details className="rounded-md border border-line px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium">
              Jawaban Anda ({terjawab.length})
            </summary>
            <div className="mt-4">
              <Ringkasan keputusan={terjawab} pohon={null} sesiId={sesi.id} />
            </div>
          </details>
          <BagianTahap sesiId={sesi.id} status={sesi.status} hasil={hasil} />
        </>
      ) : menunggu ? (
        <>
          {jumlahOtomatis > 0 && (
            <p
              role="status"
              className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
            >
              Tanya-jawab dibatasi {BATAS_PUTARAN[sesi.mode]} Putaran, jadi {jumlahOtomatis}{" "}
              pertanyaan terakhir diisi dengan jawaban yang kami sarankan. Jawaban itu ditandai
              &ldquo;Diisi otomatis&rdquo; di bawah. Periksa dulu sebelum menekan Sudah sesuai.
            </p>
          )}
          <Ringkasan keputusan={terjawab} pohon={sesi.pohon} sesiId={sesi.id} />
          <TombolSudahSesuai action={tutupPenggalianAction.bind(null, sesi.id)} />
        </>
      ) : (
        <>
          {terjawab.length > 0 && (
            <details className="rounded-md border border-line px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium">
                Jawaban Anda sebelumnya ({terjawab.length})
              </summary>
              <div className="mt-4">
                <Ringkasan keputusan={terjawab} pohon={sesi.pohon} sesiId={sesi.id} />
              </div>
            </details>
          )}
          <FormPutaran
            key={putaran.nomor}
            keputusan={putaran.keputusan}
            action={kirimJawabanAction.bind(null, sesi.id)}
          />
        </>
      )}
    </section>
  );
}

type DataProgres = {
  terjawab: number;
  total: number;
  sisaPutaran: number;
  putaranTerakhir: boolean;
};

function Progres({ terjawab, total, sisaPutaran, putaranTerakhir }: DataProgres) {
  return (
    <div className="space-y-2">
      <div
        role="progressbar"
        aria-label="Pertanyaan terjawab"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={terjawab}
        className="h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${total === 0 ? 0 : (terjawab / total) * 100}%` }}
        />
      </div>
      <p className="flex flex-wrap justify-between gap-x-4 text-sm text-muted">
        <span className="tabular-nums">
          {terjawab} dari {total} pertanyaan terjawab
        </span>
        <span>
          {putaranTerakhir
            ? "Ini Putaran terakhir. Pertanyaan yang tersisa akan diisi jawaban yang disarankan."
            : sisaPutaran <= 1
              ? "Mungkin ini Putaran terakhir"
            : `Perkiraan: ${sisaPutaran} Putaran lagi, termasuk yang ini`}
        </span>
      </p>
    </div>
  );
}

/** Daftar jawaban. Dengan `pohon`, setiap jawaban bisa diubah (selama Penggalian belum ditutup). */
function Ringkasan({
  keputusan,
  pohon,
  sesiId,
}: {
  keputusan: Keputusan[];
  pohon: PohonKeputusan | null;
  sesiId: string;
}) {
  return (
    <ol className="divide-y divide-line rounded-md border border-line">
      {keputusan.map((k) => (
        <li key={k.id} className="space-y-1 px-4 py-3">
          <p className="text-sm text-muted">{k.pertanyaan}</p>
          <p className="font-medium">
            {k.jawaban}
            {k.status === "otomatis" && (
              <span className="ml-2 rounded-sm bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-900 dark:text-amber-100">
                Diisi otomatis
              </span>
            )}
          </p>
          {pohon && (
            <FormUbah
              key={k.jawaban}
              keputusan={k}
              jumlahTurunan={
                pohon.keputusan.filter(
                  (x) => x.status !== "terbuka" && turunan(pohon, k.id).has(x.id),
                ).length
              }
              action={ubahJawabanAction.bind(null, sesiId, k.id)}
            />
          )}
        </li>
      ))}
    </ol>
  );
}
