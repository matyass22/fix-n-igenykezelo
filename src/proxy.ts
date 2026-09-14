import { NextResponse, type NextRequest } from 'next/server';
import { decrypt, SESSION_COOKIE } from '@/lib/session';

// Optimista ellenőrzés, csak a cookie alapján (adatbázis nélkül).
// A tényleges jogosultságvizsgálat a requireAdmin()-ban történik.
export async function proxy(request: NextRequest) {
  const session = await decrypt(request.cookies.get(SESSION_COOKIE)?.value);

  if (!session) {
    return NextResponse.redirect(new URL('/bejelentkezes', request.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
