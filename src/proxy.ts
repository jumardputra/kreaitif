import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Pemeriksaan cepat: tanpa cookie sesi, langsung arahkan ke halaman masuk.
// Ini hanya optimasi. Keabsahan sesi tetap diperiksa di setiap halaman yang dilindungi.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/masuk", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/ide/:path*"],
};
