import { SerwistProvider } from "@serwist/turbopack/react";
import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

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
        <SerwistProvider swUrl="/serwist/sw.js">
          <header className="border-b border-line">
            <nav className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
              <Link href="/" className="text-lg font-semibold tracking-tight">
                Kreaitif
              </Link>
              <div className="flex items-center gap-5 text-sm">
                <Link href="/tentang" className="text-muted hover:text-foreground">
                  Tentang
                </Link>
                <Link href="/ide" className="font-medium text-accent">
                  Ide Saya
                </Link>
              </div>
            </nav>
          </header>
          <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">{children}</main>
        </SerwistProvider>
      </body>
    </html>
  );
}
