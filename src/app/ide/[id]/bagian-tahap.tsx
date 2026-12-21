import { getMesinPenggalian } from "@/penggalian";
import { PETUNJUK } from "@/penggalian/blueprint";
import {
  LABEL_TAHAP,
  posisiStatus,
  TAHAP_BISA_DIKOREKSI,
  tahapSesudah,
  URUTAN_TAHAP,
  type NamaTahap,
} from "@/penggalian/tahap";
import { wajibMasuk } from "@/lib/pengguna";
import { Markdown } from "../markdown";
import { jalankanTahapAction, koreksiTahapAction, ulangiTahapAction } from "./actions";
import { FormKoreksi } from "./form-koreksi";
import { TombolSalin } from "./tombol-salin";
import { TombolTahap } from "./tombol-tahap";

type Props = {
  sesiId: string;
  status: string;
  hasil: Partial<Record<NamaTahap, { isi: string; usang: boolean }>>;
};

/** Hasil tiap tahap, tombol tahap berikutnya, dan Blueprint setelah semua tahap selesai. */
export async function BagianTahap({ sesiId, status, hasil }: Props) {
  const selesai = status === "selesai";

  return (
    <div className="space-y-8">
      <ol className="space-y-6">
        {URUTAN_TAHAP.map((tahap, i) => {
          const label = LABEL_TAHAP[tahap];
          const isi = hasil[tahap]?.isi;
          const usang = hasil[tahap]?.usang ?? false;
          const giliran = status === tahap;
          // Tahap yang sudah selesai dan masih berlaku: boleh dikoreksi atau diulang.
          const berlaku = Boolean(isi) && i < posisiStatus(status);
          const namaSesudah = tahapSesudah(tahap)
            .filter((t) => hasil[t])
            .map((t) => `"${LABEL_TAHAP[t].judul}"`);
          return (
            <li key={tahap} className="space-y-3 rounded-md border border-line p-5">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted">
                  Tahap {i + 1} dari {URUTAN_TAHAP.length}
                  {usang ? "" : isi ? " · selesai" : giliran ? " · berikutnya" : ""}
                </p>
                {usang && (
                  <p className="inline-block rounded-sm bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-900 dark:text-amber-100">
                    Perlu disusun ulang karena tahap sebelumnya berubah
                  </p>
                )}
                <h2 className="text-xl font-semibold">{label.judul}</h2>
                <p className="text-sm leading-relaxed text-muted">{label.keterangan}</p>
              </div>
              {isi && (
                // Tahap terakhir yang selesai dibuka; tahap lama bisa dibuka bila perlu.
                <details open={!selesai && URUTAN_TAHAP[i + 1] === status} className="group">
                  <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-accent">
                    <span className="group-open:hidden">Baca hasilnya</span>
                    <span className="hidden group-open:inline">Tutup</span>
                  </summary>
                  <div className="mt-2 rounded-md bg-accent-soft/40 p-4">
                    <Markdown>{isi}</Markdown>
                  </div>
                </details>
              )}
              {giliran && (
                <TombolTahap
                  label={`${usang ? "Susun ulang" : "Susun"} ${label.judul.toLowerCase()}`}
                  action={jalankanTahapAction.bind(null, sesiId)}
                />
              )}
              {berlaku && (
                <div className="flex flex-wrap items-start gap-3">
                  {TAHAP_BISA_DIKOREKSI.includes(tahap) && (
                    <FormKoreksi
                      isi={isi!}
                      tahapSesudah={namaSesudah}
                      action={koreksiTahapAction.bind(null, sesiId, tahap)}
                    />
                  )}
                  <TombolTahap
                    gaya="garis"
                    label="Ulangi tahap ini"
                    action={ulangiTahapAction.bind(null, sesiId, tahap)}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {selesai && <Blueprint sesiId={sesiId} />}
    </div>
  );
}

async function Blueprint({ sesiId }: { sesiId: string }) {
  const user = await wajibMasuk();
  const { teks, target } = await getMesinPenggalian().ambilBlueprint({ userId: user.id, sesiId });
  const petunjuk = PETUNJUK[target.id];

  return (
    <section aria-labelledby="judul-blueprint" className="space-y-6">
      <div className="space-y-2">
        <h2 id="judul-blueprint" className="text-2xl font-semibold tracking-tight">
          Blueprint untuk {target.nama}
        </h2>
        <p className="max-w-[60ch] text-muted">
          Satu perintah lengkap yang meminta {target.nama} membangun aplikasi Anda sedikit demi
          sedikit, mulai dari tampilan dasar.
        </p>
      </div>
      <TombolSalin teks={teks} idKotak="isi-blueprint" />
      <pre
        id="isi-blueprint"
        tabIndex={0}
        aria-label="Isi Blueprint"
        className="max-h-96 overflow-auto rounded-md border border-line bg-background p-4 text-sm leading-relaxed whitespace-pre-wrap"
      >
        {teks}
      </pre>
      <div className="space-y-3 rounded-md border border-line p-5">
        <h3 className="font-semibold">Cara memakainya di {target.nama}</h3>
        <ol className="list-decimal space-y-2 pl-5 leading-relaxed">
          {petunjuk.langkah.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ol>
        <a
          href={petunjuk.buka}
          target="_blank"
          rel="noopener noreferrer"
          className="tombol-garis inline-flex"
        >
          Buka {target.nama}
        </a>
      </div>
    </section>
  );
}
