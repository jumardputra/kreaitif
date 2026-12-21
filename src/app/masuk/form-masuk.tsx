"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

const SETELAH_MASUK = "/ide";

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
    if (error) setGalat("Login Google gagal. Coba lagi sebentar lagi.");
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
      setGalat("Tautan masuk gagal dikirim. Periksa alamat email Anda lalu coba lagi.");
      return;
    }
    setStatus("terkirim");
  }

  if (status === "terkirim") {
    return (
      <div role="status" className="space-y-2 rounded-md border border-line p-4">
        <p className="font-medium">Cek email Anda</p>
        <p className="text-muted">
          Kami mengirim tautan masuk ke <strong className="text-foreground">{email}</strong>.
          Tautannya berlaku 15 menit. Periksa juga folder spam.
        </p>
        <button
          type="button"
          onClick={() => setStatus("diam")}
          className="text-sm text-accent underline underline-offset-2"
        >
          Pakai email lain
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {galat && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
          {galat}
        </p>
      )}

      {googleTersedia && (
        <>
          <button
            type="button"
            onClick={masukGoogle}
            className="w-full rounded-md border border-line px-4 py-3 font-medium hover:bg-accent-soft"
          >
            Masuk dengan Google
          </button>
          <p className="text-center text-sm text-muted">atau</p>
        </>
      )}

      <form onSubmit={kirimTautan} className="space-y-3">
        <label htmlFor="email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@sekolah.sch.id"
          className="w-full rounded-md border border-line bg-background px-3 py-3 outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={status === "mengirim"}
          className="w-full rounded-md bg-accent px-4 py-3 font-medium text-background disabled:opacity-60"
        >
          {status === "mengirim" ? "Mengirim…" : "Kirim tautan masuk"}
        </button>
      </form>
    </div>
  );
}
