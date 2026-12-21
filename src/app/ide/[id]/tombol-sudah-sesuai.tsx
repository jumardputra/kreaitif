"use client";

import { useActionState } from "react";
import type { HasilTutup } from "./actions";

export function TombolSudahSesuai({ action }: { action: () => Promise<HasilTutup> }) {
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
      <button type="submit" disabled={sedangKirim} className="tombol-utama px-6">
        {sedangKirim ? "Menyimpan…" : "Sudah sesuai"}
      </button>
    </form>
  );
}
