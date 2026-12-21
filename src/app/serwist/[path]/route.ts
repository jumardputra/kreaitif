import { createSerwistRoute } from "@serwist/turbopack";
import { spawnSync } from "node:child_process";

// Revisi halaman offline mengikuti commit terakhir supaya cache-nya diperbarui setiap deploy.
const git = spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" });
const revision = (git.status === 0 && git.stdout?.trim()) || crypto.randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    additionalPrecacheEntries: [{ url: "/~offline", revision }],
    swSrc: "src/app/sw.ts",
    useNativeEsbuild: true,
  });
