// A build része: Vercelen lefuttatja a még nem alkalmazott migrációkat az adott környezet adatbázisán
// (Preview → dev adatbázis-ág, Production → éles ág). Helyi `npm run build` esetén kimarad,
// így a saját gépen a build nem módosítja az adatbázist.
import { execSync } from 'node:child_process';

if (process.env.VERCEL !== '1') {
  console.log('[migrate] Nem Vercelen fut, a migráció kimarad.');
  process.exit(0);
}

if (!process.env.DIRECT_URL) {
  console.error(
    `[migrate] Hiányzik a DIRECT_URL környezeti változó (${process.env.VERCEL_ENV ?? 'ismeretlen'} környezet). ` +
      'Add meg a Vercelen: Settings → Environments → Environment Variables.',
  );
  process.exit(1);
}

console.log(`[migrate] prisma migrate deploy (${process.env.VERCEL_ENV} környezet)`);
execSync('npx prisma migrate deploy', { stdio: 'inherit' });
