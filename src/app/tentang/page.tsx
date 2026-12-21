import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tentang",
};

export default function Tentang() {
  return (
    <article className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">Tentang Kreaitif</h1>
        <p className="text-muted">
          Kreaitif membantu orang mengubah ide aplikasi menjadi rencana kerja yang cukup jelas
          untuk dieksekusi oleh AI. Kreaitif hanya menyusun rencananya. Aplikasinya dibuat oleh
          AI pilihan Anda.
        </p>
      </header>

      <section aria-labelledby="metodologi" className="space-y-3">
        <h2 id="metodologi" className="text-xl font-semibold">
          Metodologi dan atribusi
        </h2>
        <p className="text-muted">
          Cara Kreaitif bertanya dan menyusun Blueprint diadaptasi dari kumpulan skill AI karya
          Matt Pocock (
          <a
            href="https://github.com/mattpocock/skills"
            className="underline underline-offset-2 hover:text-foreground"
          >
            github.com/mattpocock/skills
          </a>
          ), yang dirilis dengan lisensi MIT.
        </p>
        <pre className="overflow-x-auto rounded-md border border-line p-4 text-xs leading-relaxed text-muted whitespace-pre-wrap">
{`MIT License

Copyright (c) 2026 Matt Pocock

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`}
        </pre>
      </section>
    </article>
  );
}
