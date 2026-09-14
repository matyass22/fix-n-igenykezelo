import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password';

// Létrehozza az admin felhasználót, vagy frissíti a jelszavát, ha már létezik.
// Futtatás: npx prisma db seed (a .env-ből olvassa a SEED_ADMIN_* változókat)
const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Állítsd be a SEED_ADMIN_EMAIL és a SEED_ADMIN_PASSWORD változót a .env fájlban.');
  }
  if (password.length < 12) {
    throw new Error('Az admin jelszó legalább 12 karakter legyen.');
  }

  const passwordHash = await hashPassword(password);

  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: 'ADMIN' },
    create: { email, passwordHash, role: 'ADMIN' },
  });

  console.log(`Admin felhasználó kész: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
