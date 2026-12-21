import Link from "next/link";

const langkah = [
  {
    judul: "Tulis Ide Anda",
    isi: "Ceritakan aplikasi yang Anda bayangkan dengan bahasa sehari-hari. Misalnya: kuis pecahan untuk kelas 5 yang nilainya langsung muncul.",
  },
  {
    judul: "Jawab beberapa pertanyaan",
    isi: "Kreaitif bertanya hal-hal yang biasanya terlupa, seperti siapa penggunanya dan data apa yang disimpan. Setiap pertanyaan sudah punya jawaban rekomendasi, jadi Anda cukup menyetujui atau menggantinya.",
  },
  {
    judul: "Terima Blueprint",
    isi: "Hasilnya adalah perintah lengkap dan berurutan. Salin, lalu tempel ke AI pembuat aplikasi pilihan Anda.",
  },
];

export default function Beranda() {
  return (
    <div className="space-y-20 sm:space-y-24">
      <section className="space-y-6">
        <h1 className="max-w-[18ch] text-4xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-6xl">
          Ide aplikasi Anda, dirapikan sampai AI bisa membuatnya dengan benar.
        </h1>
        <p className="max-w-[58ch] text-lg leading-relaxed text-muted">
          AI sering salah menebak kalau idenya masih singkat. Kreaitif membantu Anda melengkapinya
          lewat tanya-jawab singkat, sebelum ide itu diberikan ke AI. Dibuat untuk guru dan siapa
          saja yang punya ide aplikasi.
        </p>
        <div className="pt-2">
          <Link href="/masuk" className="tombol-utama px-6">
            Mulai sekarang
          </Link>
        </div>
      </section>

      <section aria-labelledby="cara-kerja" className="space-y-8">
        <h2 id="cara-kerja" className="text-2xl font-semibold tracking-tight">
          Cara kerjanya
        </h2>
        <ol className="relative space-y-8">
          {langkah.map((l, i) => (
            <li key={l.judul} className="relative flex gap-5">
              {/* Garis penghubung antar langkah, kecuali setelah langkah terakhir. */}
              {i < langkah.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-10 bottom-[-2rem] left-[1.1875rem] w-px bg-line"
                />
              )}
              <span
                aria-hidden
                className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft font-semibold text-accent tabular-nums"
              >
                {i + 1}
              </span>
              <div className="space-y-1.5 pt-1.5">
                <h3 className="text-lg font-medium">{l.judul}</h3>
                <p className="max-w-[62ch] leading-relaxed text-muted">{l.isi}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-5 border-t border-line pt-12">
        <h2 className="text-2xl font-semibold tracking-tight">Punya ide aplikasi untuk kelas Anda?</h2>
        <p className="max-w-[58ch] leading-relaxed text-muted">
          Masuk dengan akun Google atau email, lalu tuliskan idenya.
        </p>
        <Link href="/masuk" className="tombol-utama px-6">
          Mulai sekarang
        </Link>
      </section>
    </div>
  );
}
