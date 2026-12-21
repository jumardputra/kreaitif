"use client";

import { useActionState } from "react";
import { PANJANG_JAWABAN_MAKS } from "@/penggalian/batas";
import type { Keputusan } from "@/penggalian/pohon";
import type { HasilJawab } from "./actions";
import { PILIHAN_LAIN } from "./isian";

type Props = {
  keputusan: Keputusan[];
  action: (hasil: HasilJawab, form: FormData) => Promise<HasilJawab>;
};

export function FormPutaran({ keputusan, action }: Props) {
  const [hasil, kirim, sedangKirim] = useActionState(action, null);
  const isian = hasil?.isian;

  return (
    <form action={kirim} className="space-y-8">
      {hasil?.galat && (
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-sm leading-relaxed text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
        >
          {hasil.galat}
        </p>
      )}

      <ol className="space-y-8">
        {keputusan.map((k, i) => {
          const dipilih = isian?.[`pilihan:${k.id}`] ?? k.rekomendasi;
          return (
            <li key={k.id}>
              <fieldset className="space-y-4 rounded-md border border-line p-5">
                <legend className="sr-only">
                  Pertanyaan {i + 1}: {k.pertanyaan}
                </legend>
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
                      <label key={o.label} className={KELAS_PILIHAN}>
                        <input
                          type="radio"
                          name={`pilihan:${k.id}`}
                          value={o.label}
                          defaultChecked={dipilih === o.label}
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
                          <span className="block text-sm leading-snug text-muted">
                            {o.penjelasan}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                  <label className={KELAS_PILIHAN}>
                    <input
                      type="radio"
                      name={`pilihan:${k.id}`}
                      value={PILIHAN_LAIN}
                      defaultChecked={dipilih === PILIHAN_LAIN}
                      className="mt-1 size-4 shrink-0"
                    />
                    <span className="block w-full space-y-2">
                      <span className="block font-medium">Jawaban lain</span>
                      <input
                        type="text"
                        name={`lain:${k.id}`}
                        defaultValue={isian?.[`lain:${k.id}`] ?? ""}
                        maxLength={PANJANG_JAWABAN_MAKS}
                        placeholder="Tulis jawaban Anda sendiri"
                        aria-label={`Jawaban lain untuk pertanyaan ${i + 1}`}
                        onFocus={pilihJawabanLain}
                        className="w-full rounded-md border border-line bg-background px-3 py-2 placeholder:text-muted focus:border-accent"
                      />
                    </span>
                  </label>
                </div>
              </fieldset>
            </li>
          );
        })}
      </ol>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={sedangKirim} className="tombol-utama px-6">
            Kirim jawaban
          </button>
          <button
            type="submit"
            name="aksi"
            value="rekomendasi"
            disabled={sedangKirim}
            className="tombol-garis"
          >
            Terima semua yang disarankan
          </button>
        </div>
        {sedangKirim && (
          <p role="status" className="text-sm text-muted">
            AI sedang menyusun pertanyaan berikutnya. Biasanya butuh 10–30 detik.
          </p>
        )}
      </div>
    </form>
  );
}

const KELAS_PILIHAN =
  "flex cursor-pointer gap-3 rounded-md border border-line p-3 has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-accent";

/** Mengetik di kolom "Jawaban lain" otomatis memilih opsi itu. */
function pilihJawabanLain(e: React.FocusEvent<HTMLInputElement>) {
  const radio = e.currentTarget.closest("label")?.querySelector<HTMLInputElement>("input[type=radio]");
  if (radio) radio.checked = true;
}
