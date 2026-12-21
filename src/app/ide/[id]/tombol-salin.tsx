"use client";

import { useState } from "react";

/** Menyalin Blueprint ke clipboard dengan satu tombol. `idKotak` = elemen yang berisi teksnya. */
export function TombolSalin({ teks, idKotak }: { teks: string; idKotak: string }) {
  const [status, setStatus] = useState<"diam" | "tersalin" | "ditandai">("diam");

  async function salin() {
    try {
      await navigator.clipboard.writeText(teks);
      setStatus("tersalin");
      return;
    } catch {
      // Sebagian browser menolak Clipboard API; tandai teksnya dan coba cara lama.
    }
    const kotak = document.getElementById(idKotak);
    const pilihan = window.getSelection();
    if (kotak && pilihan) {
      const rentang = document.createRange();
      rentang.selectNodeContents(kotak);
      pilihan.removeAllRanges();
      pilihan.addRange(rentang);
    }
    setStatus(document.execCommand("copy") ? "tersalin" : "ditandai");
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={salin} className="tombol-utama px-6">
        {status === "tersalin" ? "Tersalin" : "Salin Blueprint"}
      </button>
      <p role="status" className="text-sm text-muted">
        {status === "tersalin" && "Blueprint sudah disalin. Tempel di app builder Anda."}
        {status === "ditandai" && "Teks Blueprint sudah ditandai. Tekan Ctrl+C untuk menyalinnya."}
      </p>
    </div>
  );
}
