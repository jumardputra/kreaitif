"use client";

import { useActionState } from "react";
import { PANJANG_JAWABAN_MAKS } from "@/penggalian/batas";
import type { Keputusan } from "@/penggalian/pohon";
import type { HasilUbah } from "./actions";
import { PILIHAN_LAIN } from "./isian";

type Props = {
  keputusan: Keputusan;
  /** Jumlah pertanyaan sudah dijawab yang akan ditanyakan ulang kalau jawaban ini diubah. */
  jumlahTurunan: number;
  action: (hasil: HasilUbah, form: FormData) => Promise<HasilUbah>;
};

/** Tombol "Ubah" di ringkasan jawaban, yang membuka pilihan untuk satu pertanyaan. */
export function FormUbah({ keputusan: k, jumlahTurunan, action }: Props) {
  const [hasil, kirim, sedangKirim] = useActionState(action, null);
  const opsiLama = k.opsi.some((o) => o.label === k.jawaban);

  return (
    <details className="group">
      <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-accent underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Ubah</span>
        <span className="hidden group-open:inline">Batal</span>
        <span className="sr-only"> jawaban: {k.pertanyaan}</span>
      </summary>
      <form action={kirim} className="mt-2 space-y-3">
        {hasil?.galat && (
          <p
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 p-3 text-sm leading-relaxed text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
          >
            {hasil.galat}
          </p>
        )}
        <fieldset className="space-y-2">
          <legend className="sr-only">{k.pertanyaan}</legend>
          {k.opsi.map((o) => (
            <label key={o.label} className={KELAS_PILIHAN}>
              <input
                type="radio"
                name="pilihan"
                value={o.label}
                defaultChecked={k.jawaban === o.label}
                className="mt-1 size-4 shrink-0"
              />
              <span className="space-y-0.5">
                <span className="block font-medium">{o.label}</span>
                <span className="block text-sm leading-snug text-muted">{o.penjelasan}</span>
              </span>
            </label>
          ))}
          <label className={KELAS_PILIHAN}>
            <input
              type="radio"
              name="pilihan"
              value={PILIHAN_LAIN}
              defaultChecked={!opsiLama}
              className="mt-1 size-4 shrink-0"
            />
            <span className="block w-full space-y-2">
              <span className="block font-medium">Jawaban lain</span>
              <input
                type="text"
                name="lain"
                defaultValue={opsiLama ? "" : (k.jawaban ?? "")}
                maxLength={PANJANG_JAWABAN_MAKS}
                placeholder="Tulis jawaban Anda sendiri"
                aria-label="Jawaban lain"
                onFocus={pilihJawabanLain}
                className="w-full rounded-md border border-line bg-background px-3 py-2 placeholder:text-muted focus:border-accent"
              />
            </span>
          </label>
        </fieldset>
        {jumlahTurunan > 0 && (
          <p className="text-sm leading-relaxed text-muted">
            {jumlahTurunan} pertanyaan lanjutan bergantung pada jawaban ini dan akan ditanyakan
            ulang.
          </p>
        )}
        <button type="submit" disabled={sedangKirim} className="tombol-utama px-5">
          {sedangKirim ? "Menyimpan…" : "Simpan jawaban"}
        </button>
      </form>
    </details>
  );
}

const KELAS_PILIHAN =
  "flex cursor-pointer gap-3 rounded-md border border-line p-3 has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-accent";

function pilihJawabanLain(e: React.FocusEvent<HTMLInputElement>) {
  const radio = e.currentTarget.closest("label")?.querySelector<HTMLInputElement>("input[type=radio]");
  if (radio) radio.checked = true;
}
