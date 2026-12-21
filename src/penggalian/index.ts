import { getDb } from "@/db";
import { buatMesinPenggalian, type MesinPenggalian } from "./mesin";
import { portModelOpenRouter } from "./port-model";

let mesin: MesinPenggalian | undefined;

/** Mesin Penggalian untuk aplikasi: database dari DATABASE_URL, model lewat OpenRouter. */
export function getMesinPenggalian(): MesinPenggalian {
  mesin ??= buatMesinPenggalian({ db: getDb(), model: portModelOpenRouter() });
  return mesin;
}
