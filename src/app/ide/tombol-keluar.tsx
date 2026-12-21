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
      className="rounded-md border border-line px-3 py-2 text-sm hover:bg-accent-soft disabled:opacity-60"
    >
      {keluar ? "Keluar…" : "Keluar"}
    </button>
  );
}
