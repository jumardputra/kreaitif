"use client";

import { useActionState, useRef } from "react";
import type { HasilHapus } from "./actions";

type Props = {
  /** Potongan Ide, supaya Pengguna yakin Ide mana yang dihapus. */
  ide: string;
  action: () => Promise<HasilHapus>;
};

/** Hapus permanen dengan konfirmasi di dialog. */
export function TombolHapus({ ide, action }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [hasil, kirim, sedangKirim] = useActionState(action, null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="inline-flex min-h-11 shrink-0 items-center rounded-md px-3 text-sm text-muted hover:bg-red-50 hover:text-red-800 dark:hover:bg-red-950 dark:hover:text-red-200"
      >
        Hapus<span className="sr-only">: {ide}</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="judul-hapus"
        className="m-auto w-[min(32rem,calc(100%-2.5rem))] rounded-md border border-line bg-background p-6 text-foreground backdrop:bg-black/50"
      >
        <form action={kirim} className="space-y-4">
          <h2 id="judul-hapus" className="text-lg font-semibold">
            Hapus Ide ini?
          </h2>
          <p className="line-clamp-3 rounded-md bg-accent-soft px-3 py-2 text-sm leading-relaxed">
            {ide}
          </p>
          <p className="text-sm leading-relaxed text-muted">
            Ide, semua pertanyaan dan jawabannya, serta rencana aplikasi yang sudah disusun akan
            dihapus permanen dan tidak bisa dikembalikan.
          </p>
          {hasil?.galat && (
            <p
              role="alert"
              className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
            >
              {hasil.galat}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              autoFocus
              onClick={() => dialog.current?.close()}
              className="tombol-garis"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={sedangKirim}
              className="inline-flex min-h-11 items-center rounded-md bg-red-700 px-5 font-medium text-white hover:bg-red-800 disabled:opacity-60"
            >
              {sedangKirim ? "Menghapus…" : "Hapus permanen"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
