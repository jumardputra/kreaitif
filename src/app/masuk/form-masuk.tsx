"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

const SETELAH_MASUK = "/ide";

function LogoGoogle() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-5">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function FormMasuk({
  googleTersedia,
  galat: galatAwal,
}: {
  googleTersedia: boolean;
  galat: string | null;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"diam" | "mengirim" | "terkirim">("diam");
  const [galat, setGalat] = useState(galatAwal);

  async function masukGoogle() {
    setGalat(null);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: SETELAH_MASUK,
      errorCallbackURL: "/masuk?galat=google",
    });
    if (error) setGalat("Masuk dengan Google gagal. Coba lagi sebentar lagi, atau pakai email.");
  }

  async function kirimTautan(e: React.FormEvent) {
    e.preventDefault();
    setGalat(null);
    setStatus("mengirim");
    const { error } = await authClient.signIn.magicLink({
      email,
      callbackURL: SETELAH_MASUK,
      errorCallbackURL: "/masuk?galat=tautan",
    });
    if (error) {
      setStatus("diam");
      // 4xx: masalah pada isian Pengguna. 5xx atau tanpa status: masalah di pihak Kreaitif.
      setGalat(
        error.status && error.status < 500
          ? "Alamat email itu tidak bisa dipakai. Periksa penulisannya lalu coba lagi."
          : "Layanan sedang bermasalah, jadi tautan belum terkirim. Coba lagi sebentar lagi.",
      );
      return;
    }
    setStatus("terkirim");
  }

  if (status === "terkirim") {
    return (
      <div role="status" className="space-y-3 rounded-md bg-accent-soft p-5">
        <p className="font-medium">Cek email Anda</p>
        <p className="leading-relaxed text-foreground/80">
          Kami mengirim tautan masuk ke <strong className="font-medium text-foreground">{email}</strong>.
          Tautannya berlaku 15 menit. Periksa juga folder spam.
        </p>
        <button
          type="button"
          onClick={() => setStatus("diam")}
          className="-mx-1 inline-flex min-h-11 items-center px-1 text-sm font-medium text-accent underline decoration-accent/40 hover:decoration-accent"
        >
          Pakai email lain
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {galat && (
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-sm leading-relaxed text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
        >
          {galat}
        </p>
      )}

      {googleTersedia && (
        <>
          <button type="button" onClick={masukGoogle} className="tombol-garis w-full">
            <LogoGoogle />
            Masuk dengan Google
          </button>
          <div className="flex items-center gap-3 text-sm text-muted" aria-hidden>
            <span className="h-px flex-1 bg-line" />
            atau
            <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}

      <form onSubmit={kirimTautan} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@sekolah.sch.id"
            className="min-h-11 w-full rounded-md border border-line bg-background px-3 py-2.5 placeholder:text-muted focus:border-accent"
          />
        </div>
        <button type="submit" disabled={status === "mengirim"} className="tombol-utama w-full">
          {status === "mengirim" ? "Mengirim…" : "Kirim tautan masuk"}
        </button>
      </form>
    </div>
  );
}
