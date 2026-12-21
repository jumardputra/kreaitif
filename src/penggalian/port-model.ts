// Port Model: satu-satunya jalan Kreaitif memanggil model AI.
// Memvalidasi structured output, meminta ulang sekali kalau tidak valid, dan
// melaporkan Pemakaian setiap panggilan. Tes memakai model tiruan lewat `buatPortModel`.
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText, NoObjectGeneratedError, Output, type LanguageModel } from "ai";
import type { z } from "zod";

export type Tahap = "penggalian" | "glossary" | "spec" | "tiket";

export type CatatanPemakaian = {
  tahap: Tahap;
  model: string;
  tokenMasuk: number;
  tokenKeluar: number;
  biaya: number;
};

export type PermintaanModel<T> = {
  tahap: Tahap;
  skema: z.ZodType<T>;
  sistem: string;
  prompt: string;
  /** Pemeriksaan tambahan di luar skema; kembalikan daftar masalah. */
  periksa?: (hasil: T) => string[];
};

export type PortModel = {
  hasilkan<T>(permintaan: PermintaanModel<T>): Promise<{ hasil: T; pemakaian: CatatanPemakaian[] }>;
};

/** Model AI gagal memberi jawaban yang valid, bahkan setelah diminta ulang. */
export class GalatModel extends Error {
  constructor(
    message: string,
    readonly pemakaian: CatatanPemakaian[],
  ) {
    super(message);
    this.name = "GalatModel";
  }
}

type ModelTahap = { model: LanguageModel; nama: string };

export function buatPortModel(modelUntuk: (tahap: Tahap) => ModelTahap): PortModel {
  return {
    async hasilkan<T>({ tahap, skema, sistem, prompt, periksa }: PermintaanModel<T>) {
      const { model, nama } = modelUntuk(tahap);
      const pemakaian: CatatanPemakaian[] = [];
      let masalahSebelumnya: string[] = [];

      for (let percobaan = 1; percobaan <= 2; percobaan++) {
        const promptPercobaan =
          masalahSebelumnya.length === 0
            ? prompt
            : `${prompt}\n\nJawaban sebelumnya ditolak karena:\n- ${masalahSebelumnya.join("\n- ")}\nPerbaiki masalah itu dan jawab ulang secara lengkap.`;

        try {
          const r = await generateText({
            model,
            system: sistem,
            prompt: promptPercobaan,
            output: Output.object({ schema: skema }),
          });
          pemakaian.push(catat(tahap, nama, r.usage, r.providerMetadata));
          const hasil = r.output as T;
          masalahSebelumnya = periksa?.(hasil) ?? [];
          if (masalahSebelumnya.length === 0) return { hasil, pemakaian };
        } catch (e) {
          if (!NoObjectGeneratedError.isInstance(e)) throw e;
          pemakaian.push(catat(tahap, nama, e.usage, undefined));
          masalahSebelumnya = ["jawaban tidak sesuai format JSON yang diminta"];
        }
      }

      throw new GalatModel(
        `Model AI memberi jawaban tidak valid untuk tahap ${tahap}: ${masalahSebelumnya.join("; ")}`,
        pemakaian,
      );
    },
  };
}

type Usage = { inputTokens?: number; outputTokens?: number } | undefined;

function catat(tahap: Tahap, nama: string, usage: Usage, meta: unknown): CatatanPemakaian {
  const biaya = (meta as { openrouter?: { usage?: { cost?: number } } } | undefined)?.openrouter
    ?.usage?.cost;
  return {
    tahap,
    model: nama,
    tokenMasuk: usage?.inputTokens ?? 0,
    tokenKeluar: usage?.outputTokens ?? 0,
    biaya: typeof biaya === "number" ? biaya : 0,
  };
}

// --- Konfigurasi produksi --------------------------------------------------

const MODEL_BAWAAN: Record<Tahap, string> = {
  penggalian: "anthropic/claude-haiku-5.5",
  glossary: "anthropic/claude-sonnet-5.5",
  spec: "anthropic/claude-sonnet-5.5",
  tiket: "anthropic/claude-sonnet-5.5",
};

/** Port Model sungguhan lewat OpenRouter. Model per tahap bisa diganti lewat environment. */
export function portModelOpenRouter(): PortModel {
  let port: PortModel | undefined;
  return {
    hasilkan(permintaan) {
      // Dibuat saat panggilan pertama, supaya halaman yang hanya membaca data tetap
      // berjalan walau API key belum diatur.
      if (!port) {
        const apiKey = process.env.OPENROUTER_API_KEY;
        if (!apiKey) {
          throw new GalatModel("OPENROUTER_API_KEY belum diatur. Lihat .env.example.", []);
        }
        const openrouter = createOpenRouter({ apiKey, appName: "Kreaitif" });
        port = buatPortModel((tahap) => {
          const nama = process.env[`MODEL_${tahap.toUpperCase()}`] || MODEL_BAWAAN[tahap];
          return { nama, model: openrouter(nama, { usage: { include: true } }) };
        });
      }
      return port.hasilkan(permintaan);
    },
  };
}
