"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Tautan navigasi yang menandai halaman aktif, dengan area sentuh minimal 44px. */
export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const aktif = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={aktif ? "page" : undefined}
      className="-mx-2 inline-flex min-h-11 items-center px-2 text-muted hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground"
    >
      {children}
    </Link>
  );
}
