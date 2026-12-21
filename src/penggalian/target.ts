// Target Eksekusi yang tersedia di M1: AI app builder (lihat GLOSSARY.md).
export const DAFTAR_TARGET = [
  { id: "claude", nama: "Claude", keterangan: "Buat aplikasi langsung di percakapan Claude." },
  {
    id: "google-ai-studio",
    nama: "Google AI Studio",
    keterangan: "Gratis dengan akun Google, termasuk akun belajar.id.",
  },
  { id: "lovable", nama: "Lovable", keterangan: "Bisa langsung dipublikasikan sebagai situs." },
] as const;

export type TargetEksekusi = (typeof DAFTAR_TARGET)[number];
export type IdTarget = TargetEksekusi["id"];

export function cariTarget(id: string): TargetEksekusi | undefined {
  return DAFTAR_TARGET.find((t) => t.id === id);
}
