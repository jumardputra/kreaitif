"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function TombolKeluar() {
  const router = useRouter();
  const [keluar, setKeluar] = useState(false);

  async function onKeluar() {
    setKeluar(true);
    await authClient.signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={onKeluar}
      disabled={keluar}
      className="tombol-garis text-sm"
    >
      {keluar ? "Keluar…" : "Keluar"}
    </button>
  );
}
