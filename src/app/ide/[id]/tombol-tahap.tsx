"use client";

import { useActionState } from "react";
import type { HasilTahapAction } from "./actions";

/** Tombol menjalankan satu tahap, dengan indikator selama AI bekerja. */
export function TombolTahap({
  label,
  action,
  gaya = "utama",
}: {
  label: string;
  action: () => Promise<HasilTahapAction>;
  /** "garis" untuk tindakan sekunder seperti Ulangi tahap ini. */
  gaya?: "utama" | "garis";
}) {
  const [hasil, kirim, sedangKirim] = useActionState(action, null);
  return (
    <form action={kirim} className="space-y-3">
      {hasil?.galat && (
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-sm leading-relaxed text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
        >
          {hasil.galat}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={sedangKirim}
          className={gaya === "utama" ? "tombol-utama px-6" : "tombol-garis"}
        >
          {sedangKirim ? "Sedang menyusun…" : label}
        </button>
        {sedangKirim && (
          <p role="status" className="text-sm text-muted">
            AI sedang menulis. Biasanya butuh 20–60 detik; jangan tutup halaman ini.
          </p>
        )}
      </div>
    </form>
  );
}
