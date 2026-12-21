import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tentang",
};

export default function Tentang() {
  return (
    <article className="max-w-[65ch] space-y-12">
      <header className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Tentang Kreaitif</h1>
        <p className="text-lg leading-relaxed text-muted">
          Kreaitif membantu orang mengubah ide aplikasi menjadi rencana kerja yang cukup jelas
          untuk dieksekusi oleh AI. Kreaitif hanya menyusun rencananya. Aplikasinya dibuat oleh
          AI pilihan Anda.
        </p>
      </header>

      <section aria-labelledby="metodologi" className="space-y-4">
        <h2 id="metodologi" className="text-xl font-semibold">
          Metodologi dan atribusi
        </h2>
        <p className="leading-relaxed text-muted">
          Cara Kreaitif bertanya dan menyusun Blueprint diadaptasi dari kumpulan skill AI karya
          Matt Pocock (
          <a
            href="https://github.com/mattpocock/skills"
            className="text-foreground underline decoration-line hover:decoration-accent"
          >
            github.com/mattpocock/skills
          </a>
          ), yang dirilis dengan lisensi MIT.
        </p>
        <details className="group rounded-md border border-line">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
            Teks lisensi MIT
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="size-4 text-muted transition-transform duration-200 group-open:rotate-180"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6l4 4 4-4" />
            </svg>
          </summary>
          <pre className="border-t border-line p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-muted">
{`MIT License

Copyright (c) 2026 Matt Pocock

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`}
          </pre>
        </details>
      </section>
    </article>
  );
}
