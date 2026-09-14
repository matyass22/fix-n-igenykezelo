# Fix-N

A Fix-N karbantartó cég igénybejelentő, árkalkulátor és diszpécser rendszere.

**Stack:** Next.js 16 (App Router) · TypeScript · Prisma 5 · Neon PostgreSQL · Zod 4 · Tailwind CSS 4 · Vercel

## Útvonalak

| Útvonal | Leírás | Védett |
|---|---|---|
| `/` | Bemutatkozó oldal, vállalt munkák | – |
| `/felmeres` | Árkalkulátor + megrendelés, általános hibabejelentés | – |
| `/bejelentkezes` | Admin belépés | – |
| `/admin/dashboard` | Diszpécser pult: jegyek státusza, kuka | ✔ |
| `/admin/katalogus` | Árlista kezelése | ✔ |

## Első indítás

1. Függőségek telepítése:
   ```bash
   npm install
   ```
2. Másold le a `.env.example` fájlt `.env` néven, és töltsd ki:
   - `DATABASE_URL`: a Neon connection string
   - `SESSION_SECRET`: generálás: `openssl rand -base64 32`
   - `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`: az első admin fiók (a jelszó legalább 12 karakter)
3. Adatbázis séma alkalmazása és admin létrehozása:
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```
4. Fejlesztői szerver: `npm run dev` → http://localhost:3000

Az admin jelszó cseréje: írd át a `SEED_ADMIN_PASSWORD` értékét, és futtasd újra a `npx prisma db seed` parancsot.

## Adatbázis séma módosítása

A projekt migrációkat használ (`db push` helyett), így a séma minden változása visszakövethető a `prisma/migrations` mappában.

```bash
# a schema.prisma módosítása után:
npx prisma migrate dev --name rovid_leiras

# az éles adatbázisra:
npx prisma migrate deploy

# adatbázis böngésző:
npx prisma studio
```

> **Neon megjegyzés:** a migrációs parancsokat (`migrate dev`, `migrate deploy`, `migrate resolve`) **pooler nélküli** connection stringgel futtasd. Ehhez a hostnévből hagyd el a `-pooler` részt. A pooleren (PgBouncer) keresztül a Prisma migrációs zárolása beragadhat, és a következő migráció `P1002 … advisory lock` hibával elakad. Az alkalmazás maga maradhat a pooleres `DATABASE_URL`-en.
>
> ```bash
> # Git Bash:
> DATABASE_URL="postgresql://…@ep-xxx.c-6.eu-central-1.aws.neon.tech/neondb?sslmode=require" npx prisma migrate dev --name rovid_leiras
> ```

## Jogosultságkezelés

- **`src/proxy.ts`**: gyors, csak cookie alapú átirányítás minden `/admin/*` kérésnél.
- **`src/lib/dal.ts` → `requireAdmin()`**: a tényleges ellenőrzés, az adatbázisból is. **Minden admin oldal és minden admin Server Action első sora legyen `await requireAdmin()`.** A Server Action önálló POST végpont, a lapszintű védelem nem terjed ki rá.
- **`src/lib/session.ts`**: aláírt (HS256) JWT session cookie, 7 napos lejárattal.
- **`src/lib/password.ts`**: scrypt jelszó hash.

A beküldött adatokat a `src/lib/validation.ts` Zod sémái ellenőrzik a szerveren. A megrendelt tételek árát mindig a szerver olvassa ki a katalógusból.

## Git munkafolyamat

| Ág | Szerep | Vercel |
|---|---|---|
| `main` | Az élő oldal. **Közvetlenül ide nem pusholunk.** | Production |
| `dev` | Az összegyűjtött, tesztelésre kész fejlesztések | Preview |
| `feature/*` | Egy-egy fejlesztés vagy javítás | Preview |

```
feature/rovid-nev  ──PR──▶  dev  ──PR──▶  main (élő oldal)
```

**Új fejlesztés:**

```bash
git switch dev
git pull
git switch -c feature/rovid-nev

# ... munka ...
git add .
git commit -m "Rövid leírás"
git push -u origin feature/rovid-nev
```

1. GitHubon nyiss Pull Requestet: `feature/rovid-nev` → `dev`.
2. A Vercel a PR-hez Preview URL-t készít, ott próbáld ki a változást.
3. Ha jó, merge a `dev`-be.
4. **Élesítés:** PR `dev` → `main`, majd merge. Csak ekkor kerül ki az élő oldalra.

> Ha a feature ág sémát is módosít, a migrációt élesítés előtt futtasd le az éles adatbázison (`npx prisma migrate deploy`).

## Deploy (Vercel)

A Vercel minden push után automatikusan buildel:
- a `main` ágról **Production** deploy készül (élő oldal),
- minden más ágról **Preview** deploy, saját teszt-URL-lel.

A környezeti változókat a projekt beállításainál kell megadni: **Settings → Environments → Production / Preview → Environment Variables**. Szükséges: `DATABASE_URL` és `SESSION_SECRET`. A Production és a Preview kapjon külön generált `SESSION_SECRET`-et.

> **Figyelem:** ha a Preview környezet ugyanazt a `DATABASE_URL`-t kapja, mint a Production, akkor a teszt-deployok **az éles adatbázisba írnak**. Teszteléshez érdemes Neonon külön adatbázis-ágat (branch) létrehozni, és annak a connection stringjét megadni a Preview környezetnek.

## Parancsok

| Parancs | Leírás |
|---|---|
| `npm run dev` | Fejlesztői szerver |
| `npm run build` | Prisma kliens generálás + production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Típusellenőrzés |
