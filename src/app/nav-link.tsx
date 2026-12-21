"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

type Props = { href: string; children: React.ReactNode };

/**
 * Tautan navigasi yang menandai halaman aktif, dengan area sentuh minimal 44px.
 * Membaca URL butuh Suspense di rute dinamis (misalnya /ide/[id]); selama itu tautan
 * tampil tanpa tanda aktif.
 */
export function NavLink(props: Props) {
  return (
    <Suspense fallback={<Tautan {...props} aktif={false} />}>
      <NavLinkAktif {...props} />
    </Suspense>
  );
}

function NavLinkAktif(props: Props) {
  return <Tautan {...props} aktif={usePathname().startsWith(props.href)} />;
}

function Tautan({ href, children, aktif }: Props & { aktif: boolean }) {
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
