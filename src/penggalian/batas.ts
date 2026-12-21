// Batas isian yang juga dipakai formulir di browser; jangan impor database di sini.
export const PANJANG_IDE = { min: 20, maks: 4000 } as const;
/** Panjang maksimal jawaban teks bebas untuk satu pertanyaan. */
export const PANJANG_JAWABAN_MAKS = 500;
/**
 * Batas Putaran per Mode. Setelah Putaran terakhir dijawab, sisa Keputusan terbuka diisi
 * jawaban rekomendasi (status `otomatis`). Mode Developer belum dibangun di M1; batasnya
 * sementara sama dengan Awam.
 */
export const BATAS_PUTARAN: Record<"awam" | "developer", number> = { awam: 6, developer: 6 };
/** Panjang maksimal Hasil Tahap yang dikoreksi Pengguna. */
export const PANJANG_HASIL_MAKS = 20000;
