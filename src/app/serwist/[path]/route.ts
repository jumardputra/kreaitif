import { createSerwistRoute } from "@serwist/turbopack";
import { spawnSync } from "node:child_process";

// Revisi halaman offline mengikuti commit terakhir supaya cache-nya diperbarui setiap deploy.
const git = spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" });
const revision = (git.status === 0 && git.stdout?.trim()) || crypto.randomUUID();

const route = createSerwistRoute({
  additionalPrecacheEntries: [{ url: "/~offline", revision }],
  swSrc: "src/app/sw.ts",
  useNativeEsbuild: true,
});

export const { dynamic, dynamicParams, revalidate, generateStaticParams } = route;

// Service worker yang menghapus dirinya sendiri. Saat pengembangan, service worker lama
// (misalnya dari `npm start`) menahan file JavaScript dan CSS lama sehingga halaman tampil
// tanpa gaya dan tombol tidak bekerja. Browser memeriksa versi baru service worker setiap
// navigasi, jadi versi ini menggantikannya lalu menghapus diri beserta cache-nya.
const SW_PENGHAPUS = `
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const nama of await caches.keys()) await caches.delete(nama);
    await self.registration.unregister();
    for (const klien of await self.clients.matchAll({ type: "window" })) klien.navigate(klien.url);
  })());
});
`;

export function GET(...args: Parameters<typeof route.GET>) {
  if (process.env.NODE_ENV === "development") {
    return new Response(SW_PENGHAPUS, {
      headers: { "Content-Type": "application/javascript", "Cache-Control": "no-store" },
    });
  }
  return route.GET(...args);
}
