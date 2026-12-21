import { SerwistProvider } from "@serwist/turbopack/react";
import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { NavLink } from "./nav-link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  applicationName: "Kreaitif",
  title: {
    default: "Kreaitif: ubah ide jadi aplikasi",
    template: "%s · Kreaitif",
  },
  description:
    "Ketik ide aplikasi Anda, jawab beberapa pertanyaan, lalu dapatkan Blueprint yang siap dijalankan oleh AI.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Kreaitif",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: "/icons/icon-192.png",
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#1f4d3a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {/* Service worker hanya untuk build produksi; lihat src/app/serwist/[path]/route.ts. */}
        <SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV === "development"}>
          <a
            href="#isi"
            className="sr-only rounded-md bg-accent px-4 py-2 text-on-accent focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10"
          >
            Lewati ke isi halaman
          </a>
          <header className="border-b border-line">
            <nav
              aria-label="Utama"
              className="mx-auto flex max-w-3xl items-center justify-between px-5 py-2"
            >
              <Link
                href="/"
                className="-mx-2 inline-flex min-h-11 items-center px-2 text-lg font-semibold tracking-tight"
              >
                Kreaitif
              </Link>
              <div className="flex items-center gap-4 text-sm">
                <NavLink href="/tentang">Tentang</NavLink>
                <NavLink href="/ide">Ide Saya</NavLink>
              </div>
            </nav>
          </header>
          <main id="isi" className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-16">
            {children}
          </main>
        </SerwistProvider>
      </body>
    </html>
  );
}
