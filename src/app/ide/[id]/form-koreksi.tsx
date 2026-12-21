"use client";

import { useActionState } from "react";
import { PANJANG_HASIL_MAKS } from "@/penggalian/batas";
import type { HasilTahapAction } from "./actions";

type Props = {
  isi: string;
  /** Nama tahap sesudahnya yang perlu disusun ulang setelah koreksi. */
  tahapSesudah: string[];
  action: (hasil: HasilTahapAction, form: FormData) => Promise<HasilTahapAction>;
};

/** Mengoreksi isi Hasil Tahap sebagai teks. */
export function FormKoreksi({ isi, tahapSesudah, action }: Props) {
  const [hasil, kirim, sedangKirim] = useActionState(action, null);
  return (
    <details className="group open:basis-full">
      <summary className="tombol-garis inline-flex cursor-pointer [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Koreksi</span>
        <span className="hidden group-open:inline">Batal koreksi</span>
      </summary>
      <form action={kirim} className="mt-3 space-y-3">
        {hasil?.galat && (
          <p
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 p-3 text-sm leading-relaxed text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
          >
            {hasil.galat}
          </p>
        )}
        <label className="block space-y-2">
          <span className="block text-sm text-muted">
            Ubah teks di bawah. Tanda # menandai judul dan tanda ** menebalkan kata; biarkan saja
            kalau ragu.
          </span>
          <textarea
            name="isi"
            defaultValue={isi}
            required
            maxLength={PANJANG_HASIL_MAKS}
            rows={14}
            className="w-full rounded-md border border-line bg-background px-3 py-2.5 font-mono text-sm leading-relaxed focus:border-accent"
          />
        </label>
        {tahapSesudah.length > 0 && (
          <p className="text-sm leading-relaxed text-muted">
            Setelah disimpan, {tahapSesudah.join(" dan ")} perlu disusun ulang dari isi yang baru.
          </p>
        )}
        <button type="submit" disabled={sedangKirim} className="tombol-utama px-5">
          {sedangKirim ? "Menyimpan…" : "Simpan koreksi"}
        </button>
      </form>
    </details>
  );
}
