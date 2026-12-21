// Penjaga Kuota: aturan murni kuota gratis bulanan. Kuota disimpan sebagai nilai biaya
// (dolar AS, sama dengan catatan Pemakaian), dan ditampilkan sebagai perkiraan jumlah Blueprint.

export type KonfigurasiKuota = {
  /** Batas biaya Pemakaian per Pengguna per bulan kalender. */
  batasBulanan: number;
  /** Perkiraan biaya satu Blueprint, dipakai selama data Blueprint selesai belum cukup. */
  biayaAwalBlueprint: number;
  /** Jumlah Blueprint selesai minimal sebelum rata-rata sungguhan dipakai. */
  minimalData: number;
  sekarang: () => Date;
};

/** Bulan kalender mengikuti WIB, karena Pengguna Kreaitif berada di Indonesia. */
const SELISIH_WIB_MS = 7 * 60 * 60 * 1000;

/** Awal bulan kalender (WIB) dari `waktu`, dan tanggal isi ulang kuota (awal bulan berikutnya). */
export function bulanKuota(waktu: Date): { awal: Date; isiUlang: Date } {
  const wib = new Date(waktu.getTime() + SELISIH_WIB_MS);
  const tahun = wib.getUTCFullYear();
  const bulan = wib.getUTCMonth();
  return {
    awal: new Date(Date.UTC(tahun, bulan, 1) - SELISIH_WIB_MS),
    isiUlang: new Date(Date.UTC(tahun, bulan + 1, 1) - SELISIH_WIB_MS),
  };
}

/** Tanggal untuk Pengguna, misalnya "1 Januari 2027". */
export function formatTanggal(waktu: Date): string {
  return waktu.toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" });
}

/** Konfigurasi dari environment. Nilai bawaan cocok untuk pilot kecil; setel setelah ada data. */
export function kuotaDariEnv(): KonfigurasiKuota {
  const angka = (nama: string, bawaan: number) => {
    const nilai = Number(process.env[nama]);
    return process.env[nama] && Number.isFinite(nilai) && nilai >= 0 ? nilai : bawaan;
  };
  return {
    batasBulanan: angka("KUOTA_BULANAN_USD", 1),
    biayaAwalBlueprint: angka("PERKIRAAN_BIAYA_BLUEPRINT_USD", 0.15),
    minimalData: 5,
    sekarang: () => new Date(),
  };
}
