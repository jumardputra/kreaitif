"use client";

import { useActionState, useState } from "react";
import { PANJANG_IDE } from "@/penggalian/batas";
import { DAFTAR_TARGET } from "@/penggalian/target";
import { mulaiSesiAction, type HasilMulai } from "./actions";

const CONTOH =
  "Kuis pecahan untuk siswa kelas 5. Siswa menjawab 10 soal pilihan ganda, nilainya langsung muncul, dan saya bisa melihat nilai semua siswa di satu halaman.";

export function FormIde() {
  const [hasil, kirim, sedangKirim] = useActionState<HasilMulai, FormData>(mulaiSesiAction, null);
  const [ide, setIde] = useState(hasil?.ide ?? "");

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

      <div className="space-y-2">
        <label htmlFor="ide" className="block font-medium">
          Ide aplikasi
        </label>
        <textarea
          id="ide"
          name="ide"
          required
          minLength={PANJANG_IDE.min}
          maxLength={PANJANG_IDE.maks}
          rows={6}
          value={ide}
          onChange={(e) => setIde(e.target.value)}
          placeholder={`Contoh: ${CONTOH}`}
          aria-describedby="ide-petunjuk ide-privasi"
          className="w-full rounded-md border border-line bg-background px-3 py-2.5 leading-relaxed placeholder:text-muted focus:border-accent"
        />
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 text-sm text-muted">
          <p id="ide-petunjuk">Tulis siapa penggunanya dan apa yang mereka lakukan.</p>
          <p className="tabular-nums" aria-live="polite">
            {ide.length}/{PANJANG_IDE.maks}
          </p>
        </div>
        <p
          id="ide-privasi"
          className="rounded-md bg-accent-soft px-3 py-2 text-sm leading-relaxed text-foreground/80"
        >
          Jangan tuliskan data pribadi siswa, seperti nama lengkap, nilai, atau nomor telepon.
        </p>
      </div>

      <fieldset className="space-y-3">
        <legend className="font-medium">Akan dibuat dengan</legend>
        <p className="text-sm text-muted">Pertanyaan dan hasil akhirnya disesuaikan dengan alat ini.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {DAFTAR_TARGET.map((t, i) => (
            <label
              key={t.id}
              className="flex cursor-pointer gap-3 rounded-md border border-line p-4 has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="target"
                value={t.id}
                defaultChecked={hasil ? hasil.target === t.id : i === 0}
                className="mt-1 size-4 shrink-0"
              />
              <span className="space-y-1">
                <span className="block font-medium">{t.nama}</span>
                <span className="block text-sm leading-snug text-muted">{t.keterangan}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={sedangKirim} className="tombol-utama px-6">
          {sedangKirim ? "Menyusun pertanyaan…" : "Mulai tanya-jawab"}
        </button>
        {sedangKirim && (
          <p role="status" className="text-sm text-muted">
            AI sedang membaca Ide Anda. Biasanya butuh 10–30 detik.
          </p>
        )}
      </div>
    </form>
  );
}
