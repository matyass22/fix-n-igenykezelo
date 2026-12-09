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
| `/admin/jegyek/[id]` | Jegy szerkesztése egyeztetés után, módosítási előzmények | ✔ |
| `/admin/katalogus` | Árlista kezelése | ✔ |

## Első indítás

1. Függőségek telepítése:
   ```bash
   npm install
   ```
2. Másold le a `.env.example` fájlt `.env` néven, és töltsd ki:
   - `DATABASE_URL`: a Neon **`dev`** adatbázis-ág **pooleres** connection stringje (a hostnévben `-pooler` szerepel)
   - `DIRECT_URL`: ugyanennek az ágnak a **pooler nélküli** connection stringje (a migrációk ezt használják)
   - `SESSION_SECRET`: generálás: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
   - `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`: az első admin fiók (a jelszó legalább 12 karakter)
3. Adatbázis séma alkalmazása és admin létrehozása:
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```
4. Fejlesztői szerver: `npm run dev` → http://localhost:3000

Az admin jelszó cseréje: írd át a `SEED_ADMIN_PASSWORD` értékét, és futtasd újra a `npx prisma db seed` parancsot.

## Adatbázis környezetek

A Neon projektben két adatbázis-ág van. Az éles ügyféladatok soha nem keverednek a fejlesztéssel.

| Környezet | Git ág | Neon adatbázis-ág |
|---|---|---|
| Saját gép (`.env`) | bármelyik | `dev` |
| Vercel Preview | `feature/*`, `dev` | `dev` |
| Vercel Production | `main` | `production` (éles) |

A `dev` ág a `production` ágból jött létre, amikor az még csak tesztadatot tartalmazott.

> **Élesítés után a `dev` ágat ne hozd létre újra a `production`-ből, és a Neon konzolon ne használd a „Reset from parent” gombot.**
> Az éles ügyféladat így átkerülne a fejlesztői adatbázisba, amit a helyi `.env` és minden Vercel Preview elér. Fejlesztéshez tesztadatot használj.
> Ha mégis átkerült éles adat, a `dev` ágon üríthető a három érintett tábla:
>
> ```sql
> TRUNCATE "AppointmentItem", "TicketEditLog", "Appointment" RESTART IDENTITY CASCADE;
> ```
>
> Az árlistát, a szakágakat és az admin fiókokat ez nem érinti.

## Adatbázis séma módosítása

A projekt migrációkat használ (`db push` helyett), így a séma minden változása visszakövethető a `prisma/migrations` mappában.

1. A feature ágon módosítsd a `schema.prisma`-t, és hozd létre a migrációt. Ez a helyi `.env`-ben megadott **`dev`** adatbázison fut:
   ```bash
   npx prisma migrate dev --name rovid_leiras
   ```
2. Push után a Vercel Preview build a `dev` adatbázison is lefuttatja az esetleg még hiányzó migrációkat.
3. A `dev` → `main` merge után a Production build **automatikusan lefuttatja** a migrációt az éles adatbázison (`prisma migrate deploy`, lásd `prisma/migrate-deploy.mjs`). Kézzel nincs teendő.

Adatbázis böngésző: `npx prisma studio`

> **A migrációs parancsok a `DIRECT_URL`-t használják** (`directUrl` a `schema.prisma`-ban). A Neon pooleren (PgBouncer) keresztül a Prisma migrációs zárolása beragadhat, a pooler nélküli kapcsolaton ez nem fordul elő.

### Biztonságos migrációk

A migráció élesítéskor **a kód előtt** fut, ezért rövid ideig a régi kód fut az új sémán. A migráció legyen visszafelé kompatibilis:

- **Hozzáadni szabad:** új tábla, új opcionális (nullable) oszlop, új oszlop alapértékkel.
- **Törlés vagy átnevezés két élesítésben:** először az új oszlop és az azt használó kód megy ki, a régi oszlop törlése csak egy későbbi élesítésben.
- **Kockázatos migráció előtt** a Neon konzolon készíts mentés-ágat a `production` ágból. A Neon ezen felül néhány órára visszamenőleg vissza tudja állítani az adatbázist.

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

## Deploy (Vercel)

A Vercel minden push után automatikusan buildel:
- a `main` ágról **Production** deploy készül (élő oldal),
- minden más ágról **Preview** deploy, saját teszt-URL-lel.

A build lépései: `prisma generate` → migrációk (`prisma/migrate-deploy.mjs`, csak Vercelen) → `next build`.

A környezeti változókat a projekt beállításainál kell megadni: **Settings → Environments → Production / Preview → Environment Variables**.

| Változó | Preview | Production |
|---|---|---|
| `DATABASE_URL` | a `dev` ág pooleres stringje | a `production` ág pooleres stringje |
| `DIRECT_URL` | a `dev` ág pooler nélküli stringje | a `production` ág pooler nélküli stringje |
| `SESSION_SECRET` | külön generált érték | külön generált érték |

Ha a `DIRECT_URL` hiányzik, a Vercel build érthető hibaüzenettel leáll.

## Parancsok

| Parancs | Leírás |
|---|---|
| `npm run dev` | Fejlesztői szerver |
| `npm run build` | Prisma kliens generálás + (Vercelen) migrációk + production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Típusellenőrzés |
