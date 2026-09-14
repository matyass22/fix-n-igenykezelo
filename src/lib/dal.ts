import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { decrypt, SESSION_COOKIE } from '@/lib/session';

// A cookie mellett az adatbázisból is ellenőriz: a törölt vagy lefokozott felhasználó régi cookie-val sem jut be
export const getCurrentAdmin = cache(async () => {
  const cookieStore = await cookies();
  const session = await decrypt(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, role: true },
  });

  return user?.role === 'ADMIN' ? user : null;
});

// Minden admin oldal ÉS minden admin Server Action elején kötelező.
// A Server Action önálló POST végpont, a lapszintű ellenőrzés nem védi.
export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect('/bejelentkezes');
  return admin;
}
