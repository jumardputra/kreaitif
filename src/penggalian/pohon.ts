// Pohon Keputusan: bentuk data dan aturan murninya (ADR-0002).
// Tidak ada akses database atau AI di file ini.
import { z } from "zod";

export const STATUS_KEPUTUSAN = ["terbuka", "terjawab", "otomatis"] as const;

export type Opsi = { label: string; penjelasan: string };

export type Keputusan = {
  id: string;
  judul: string;
  pertanyaan: string;
  /** Mengapa pertanyaan ini penting, dalam bahasa Pengguna. */
  alasan: string;
  opsi: Opsi[];
  /** Label salah satu opsi. */
  rekomendasi: string;
  /** Id Keputusan lain yang harus terjawab lebih dulu. */
  prasyarat: string[];
  status: (typeof STATUS_KEPUTUSAN)[number];
  jawaban: string | null;
  /** Nomor Putaran tempat Keputusan ini dijawab. */
  putaran: number | null;
};

export type PohonKeputusan = { keputusan: Keputusan[] };

/** Keputusan seperti yang diusulkan AI: belum punya status dan jawaban. */
export const skemaKeputusanBaru = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9-]+$/, "id memakai huruf kecil, angka, dan tanda hubung")
    .describe("id singkat dan unik, misalnya `pengguna-utama`"),
  judul: z.string().min(1).max(80).describe("judul pendek, 2-6 kata"),
  pertanyaan: z.string().min(1).describe("pertanyaan lengkap untuk Pengguna"),
  alasan: z.string().min(1).describe("1-2 kalimat mengapa jawaban ini memengaruhi aplikasinya"),
  opsi: z
    .array(
      z.object({
        label: z.string().min(1).max(120),
        penjelasan: z.string().min(1),
      }),
    )
    .min(2)
    .max(4),
  rekomendasi: z.string().describe("salin persis `label` dari salah satu opsi"),
  prasyarat: z
    .array(z.string())
    .describe("id Keputusan yang harus dijawab lebih dulu; kosong kalau bisa ditanyakan sekarang"),
});

export type KeputusanBaru = z.infer<typeof skemaKeputusanBaru>;

/**
 * Memeriksa usulan Keputusan baru terhadap pohon yang ada.
 * Mengembalikan daftar masalah; kosong berarti usulan bisa dipakai.
 */
export function periksaUsulan(pohon: PohonKeputusan, usulan: KeputusanBaru[]): string[] {
  const masalah: string[] = [];
  const idLama = new Set(pohon.keputusan.map((k) => k.id));
  const idBaru = new Set<string>();

  for (const k of usulan) {
    if (idLama.has(k.id) || idBaru.has(k.id)) masalah.push(`id "${k.id}" sudah dipakai`);
    idBaru.add(k.id);
    if (!k.opsi.some((o) => o.label === k.rekomendasi)) {
      masalah.push(`rekomendasi "${k.id}" bukan salah satu label opsinya`);
    }
  }

  const semuaId = new Set([...idLama, ...idBaru]);
  for (const k of usulan) {
    for (const p of k.prasyarat) {
      if (p === k.id) masalah.push(`"${k.id}" tidak boleh menjadi prasyarat dirinya sendiri`);
      else if (!semuaId.has(p)) masalah.push(`prasyarat "${p}" pada "${k.id}" tidak ada`);
    }
  }

  if (masalah.length === 0 && adaSiklus([...pohon.keputusan, ...usulan])) {
    masalah.push("prasyarat membentuk lingkaran");
  }
  return masalah;
}

export function tambahKeputusan(pohon: PohonKeputusan, usulan: KeputusanBaru[]): PohonKeputusan {
  return {
    keputusan: [
      ...pohon.keputusan,
      ...usulan.map((k) => ({ ...k, status: "terbuka" as const, jawaban: null, putaran: null })),
    ],
  };
}

/** Perubahan yang diusulkan AI setelah sebuah Putaran dijawab. */
export const skemaPerubahan = z.object({
  keputusan: z
    .array(skemaKeputusanBaru)
    .max(6)
    .describe("Keputusan baru, atau Keputusan terbuka yang direvisi (id sama dengan yang lama)"),
  hapus: z.array(z.string()).describe("id Keputusan terbuka yang sudah tidak relevan"),
});

export type PerubahanPohon = z.infer<typeof skemaPerubahan>;

/** Mencatat jawaban Pengguna untuk satu Putaran. `jawaban` memetakan id Keputusan ke jawabannya. */
export function catatJawaban(
  pohon: PohonKeputusan,
  jawaban: Map<string, string>,
  nomorPutaran: number,
): PohonKeputusan {
  return {
    keputusan: pohon.keputusan.map((k) =>
      jawaban.has(k.id)
        ? { ...k, status: "terjawab" as const, jawaban: jawaban.get(k.id)!, putaran: nomorPutaran }
        : k,
    ),
  };
}

/**
 * Menerapkan perubahan dari AI: menambah Keputusan baru, merevisi atau menghapus Keputusan
 * yang masih terbuka. Keputusan yang sudah dijawab tidak boleh disentuh; kalau ada masalah,
 * pohon dikembalikan apa adanya beserta daftar masalahnya.
 */
export function terapkanPerubahan(
  pohon: PohonKeputusan,
  { keputusan: usulan, hapus }: PerubahanPohon,
): { pohon: PohonKeputusan; masalah: string[] } {
  const lama = new Map(pohon.keputusan.map((k) => [k.id, k]));
  const masalah: string[] = [];

  for (const id of new Set([...usulan.map((k) => k.id), ...hapus])) {
    const k = lama.get(id);
    if (k && k.status !== "terbuka") {
      masalah.push(`Keputusan "${id}" sudah terjawab dan tidak boleh diubah atau dihapus`);
    }
  }
  for (const id of hapus) {
    if (!lama.has(id)) masalah.push(`Keputusan "${id}" yang mau dihapus tidak ada`);
  }
  if (masalah.length > 0) return { pohon, masalah };

  const idHapus = new Set(hapus);
  const revisi = new Map(usulan.filter((k) => lama.has(k.id)).map((k) => [k.id, k]));
  const tetap = pohon.keputusan.filter((k) => !idHapus.has(k.id) && !revisi.has(k.id));

  for (const k of [...tetap, ...usulan]) {
    for (const p of k.prasyarat) {
      if (idHapus.has(p)) masalah.push(`"${k.id}" masih bergantung pada "${p}" yang dihapus`);
    }
  }
  masalah.push(...periksaUsulan({ keputusan: tetap }, usulan));
  if (masalah.length > 0) return { pohon, masalah };

  const baru = (k: KeputusanBaru): Keputusan => ({
    ...k,
    status: "terbuka",
    jawaban: null,
    putaran: null,
  });
  return {
    pohon: {
      keputusan: [
        ...pohon.keputusan
          .filter((k) => !idHapus.has(k.id))
          .map((k) => (revisi.has(k.id) ? baru(revisi.get(k.id)!) : k)),
        ...usulan.filter((k) => !lama.has(k.id)).map(baru),
      ],
    },
    masalah: [],
  };
}

/**
 * Perkiraan sisa Putaran untuk Keputusan yang sudah diketahui: panjang rantai prasyarat
 * terpanjang di antara Keputusan terbuka. AI masih bisa menambah Keputusan, jadi ini batas bawah.
 */
export function perkiraanSisaPutaran(pohon: PohonKeputusan): number {
  const terbuka = new Map(
    pohon.keputusan.filter((k) => k.status === "terbuka").map((k) => [k.id, k.prasyarat]),
  );
  const kedalaman = new Map<string, number>();
  const hitung = (id: string): number => {
    const tersimpan = kedalaman.get(id);
    if (tersimpan !== undefined) return tersimpan;
    const nilai =
      1 + Math.max(0, ...(terbuka.get(id) ?? []).filter((p) => terbuka.has(p)).map(hitung));
    kedalaman.set(id, nilai);
    return nilai;
  };
  return Math.max(0, ...[...terbuka.keys()].map(hitung));
}

/** Putaran = semua Keputusan terbuka yang semua prasyaratnya sudah terjawab. */
export function putaranBerikutnya(pohon: PohonKeputusan): Keputusan[] {
  const terjawab = new Set(
    pohon.keputusan.filter((k) => k.status !== "terbuka").map((k) => k.id),
  );
  return pohon.keputusan.filter(
    (k) => k.status === "terbuka" && k.prasyarat.every((p) => terjawab.has(p)),
  );
}

function adaSiklus(daftar: { id: string; prasyarat: string[] }[]): boolean {
  const peta = new Map(daftar.map((k) => [k.id, k.prasyarat]));
  const status = new Map<string, "dikunjungi" | "selesai">();
  const kunjungi = (id: string): boolean => {
    if (status.get(id) === "selesai") return false;
    if (status.get(id) === "dikunjungi") return true;
    status.set(id, "dikunjungi");
    for (const p of peta.get(id) ?? []) if (kunjungi(p)) return true;
    status.set(id, "selesai");
    return false;
  };
  return daftar.some((k) => kunjungi(k.id));
}

/**
 * Batas Putaran tercapai: semua Keputusan yang masih terbuka diisi jawaban rekomendasinya
 * dan diberi status `otomatis`, tercatat pada Putaran terakhir.
 */
export function isiOtomatis(pohon: PohonKeputusan, nomorPutaran: number): PohonKeputusan {
  return {
    keputusan: pohon.keputusan.map((k) =>
      k.status === "terbuka"
        ? { ...k, status: "otomatis" as const, jawaban: k.rekomendasi, putaran: nomorPutaran }
        : k,
    ),
  };
}

/** Semua Keputusan yang bergantung pada `id`, langsung maupun tidak langsung. */
export function turunan(pohon: PohonKeputusan, id: string): Set<string> {
  const hasil = new Set<string>();
  let bertambah = true;
  while (bertambah) {
    bertambah = false;
    for (const k of pohon.keputusan) {
      if (!hasil.has(k.id) && k.prasyarat.some((p) => p === id || hasil.has(p))) {
        hasil.add(k.id);
        bertambah = true;
      }
    }
  }
  return hasil;
}

/**
 * Mengganti jawaban Keputusan yang sudah dijawab. Nomor Putarannya tetap, dan semua
 * turunannya dibuka kembali supaya ditanyakan ulang berdasarkan jawaban baru.
 */
export function gantiJawaban(
  pohon: PohonKeputusan,
  id: string,
  jawaban: string,
): { pohon: PohonKeputusan; dibuka: string[] } {
  const dibuka = turunan(pohon, id);
  return {
    pohon: {
      keputusan: pohon.keputusan.map((k) =>
        k.id === id
          ? { ...k, status: "terjawab" as const, jawaban }
          : dibuka.has(k.id)
            ? { ...k, status: "terbuka" as const, jawaban: null, putaran: null }
            : k,
      ),
    },
    dibuka: pohon.keputusan.filter((k) => dibuka.has(k.id) && k.status !== "terbuka").map((k) => k.id),
  };
}
