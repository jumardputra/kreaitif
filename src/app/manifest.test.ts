import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("manifest PWA", () => {
  const m = manifest();

  it("bisa dipasang sebagai aplikasi berdiri sendiri", () => {
    expect(m.name).toBe("Kreaitif");
    expect(m.start_url).toBe("/");
    expect(m.display).toBe("standalone");
  });

  it("menyediakan ikon 192 dan 512 piksel yang benar-benar ada", () => {
    const sizes = m.icons?.map((i) => i.sizes);
    expect(sizes).toContain("192x192");
    expect(sizes).toContain("512x512");
    for (const icon of m.icons ?? []) {
      expect(existsSync(`public${icon.src}`), icon.src).toBe(true);
    }
  });
});
