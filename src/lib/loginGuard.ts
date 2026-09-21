import 'server-only';
import { headers } from 'next/headers';
import { prisma } from '@/lib/prisma';

// A belépés korlátozása és naplózása. Külső szolgáltatás nélkül, adatbázisból:
// a Vercelen minden kérés más példányon futhat, ezért memóriában számolni nem lehet.

// Ezen az időablakon belül számoljuk a sikertelen próbálkozásokat
const WINDOW_MS = 15 * 60 * 1000;
// Ennyi sikertelen próbálkozás után zárjuk az adott e-mail címet
const MAX_PER_EMAIL = 5;
// És ennyi után az adott IP-címet. Lazább, mert egy IP mögött több ember is lehet
const MAX_PER_IP = 10;
// A naplót ennyi ideig őrizzük; a takarítás sikeres belépéskor fut
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

// IPv6 cím legfeljebb 45 karakter, ennél hosszabbat nem tárolunk
const MAX_IP_LENGTH = 45;

// A kérés forrás IP-címe. A Vercel az x-forwarded-for elejére teszi a valódi klienst;
// helyi fejlesztésnél a fejléc hiányozhat, ilyenkor null, és az IP-alapú korlát kimarad
export async function getClientIp() {
  const headerList = await headers();
  const first = headerList.get('x-forwarded-for')?.split(',')[0]?.trim();
  return first ? first.slice(0, MAX_IP_LENGTH) : null;
}

export type LoginBlock = { retryMinutes: number };

// Az utolsó sikeres belépés óta eltelt sikertelen próbálkozások. A sikeres belépés nullázza a számlálót,
// de a naplót nem töröljük: a számlálás kezdőpontját toljuk előre
async function countFailures(where: { email: string } | { ip: string }) {
  const windowStart = Date.now() - WINDOW_MS;

  const lastSuccess = await prisma.loginAttempt.findFirst({
    where: { ...where, success: true },
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true },
  });

  const since = new Date(Math.max(windowStart, lastSuccess?.createdAt.getTime() ?? 0));

  const failures = await prisma.loginAttempt.findMany({
    where: { ...where, success: false, createdAt: { gte: since } },
    orderBy: { createdAt: 'asc' },
    select: { createdAt: true },
  });

  return failures.map((attempt) => attempt.createdAt);
}

// Mennyi idő múlva próbálkozhat újra: a legrégebbi beszámított próbálkozás kiesésekor
function retryMinutes(failures: Date[]) {
  const retryAt = failures[0].getTime() + WINDOW_MS;
  return Math.max(1, Math.ceil((retryAt - Date.now()) / 60_000));
}

// Szabad-e most próbálkozni. A hívó ezt a jelszó ellenőrzése ELŐTT kérdezi meg:
// a scrypt drága, és egy lezárt próbálkozás ne terhelje a szervert
export async function checkLoginAllowed(email: string, ip: string | null): Promise<LoginBlock | null> {
  const [emailFailures, ipFailures] = await Promise.all([
    countFailures({ email }),
    ip ? countFailures({ ip }) : Promise.resolve([]),
  ]);

  if (emailFailures.length >= MAX_PER_EMAIL) return { retryMinutes: retryMinutes(emailFailures) };
  if (ipFailures.length >= MAX_PER_IP) return { retryMinutes: retryMinutes(ipFailures) };

  return null;
}

export async function recordLoginAttempt(email: string, ip: string | null, success: boolean) {
  await prisma.loginAttempt.create({ data: { email, ip, success } });
}

// A lejárt naplósorok törlése. Sikeres belépéskor fut, mert az ritka, és így nem kell ütemezett feladat
export async function purgeOldLoginAttempts() {
  await prisma.loginAttempt.deleteMany({
    where: { createdAt: { lt: new Date(Date.now() - RETENTION_MS) } },
  });
}
