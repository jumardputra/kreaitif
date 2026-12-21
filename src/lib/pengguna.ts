import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";

/** Pengguna yang sedang login; mengarahkan ke halaman Masuk kalau belum. */
export async function wajibMasuk() {
  // headers() dulu: menandai halaman ini dinamis sebelum instance login dibuat.
  const h = await headers();
  const sesi = await getAuth().api.getSession({ headers: h });
  if (!sesi) redirect("/masuk");
  return sesi.user;
}
