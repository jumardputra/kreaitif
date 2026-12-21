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
    <div className="space-y-14">
      <section className="space-y-5">
        <p className="text-sm font-medium text-accent">Untuk guru dan siapa saja yang punya ide</p>
        <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Ide aplikasi Anda, dirapikan sampai AI bisa membuatnya dengan benar.
        </h1>
        <p className="max-w-xl text-lg text-muted">
          AI sering salah menebak kalau idenya masih singkat. Kreaitif membantu Anda melengkapinya
          lewat tanya-jawab singkat, sebelum ide itu diberikan ke AI.
        </p>
        <Link
          href="/masuk"
          className="inline-block rounded-md bg-accent px-5 py-3 font-medium text-background"
        >
          Mulai sekarang
        </Link>
      </section>

      <section aria-labelledby="cara-kerja" className="space-y-6">
        <h2 id="cara-kerja" className="text-xl font-semibold">
          Cara kerjanya
        </h2>
        <ol className="space-y-6">
          {langkah.map((l, i) => (
            <li key={l.judul} className="flex gap-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line text-sm font-medium">
                {i + 1}
              </span>
              <div className="space-y-1">
                <h3 className="font-medium">{l.judul}</h3>
                <p className="text-muted">{l.isi}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
