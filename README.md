# Fix-N – webes igénykezelő rendszer

Egy kecskeméti karbantartó vállalkozás weboldala és belső igénykezelő rendszere. Az ügyfél árkalkulátorral állít össze megrendelést, vagy szabad szöveggel jelent be hibát. A vállalkozó egy diszpécser pulton kezeli a beérkezett igényeket, egyeztetés után szerkeszti őket, és nyomtatható munkalapot meg jótállási jegyet készít.

Szakdolgozati projekt: *Webes igénykezelő rendszer fejlesztése karbantartó vállalkozás számára Next.js alapokon*.

> **Bemutató változat.** A vállalkozó neve, azonosítói és elérhetőségei, valamint a mintaadatok (ügyfelek, jegyek, árak) kitaláltak.

## Funkciók

**Nyilvános oldal**

- Bemutatkozás és szakágak (a szövegük az admin felületről szerkeszthető)
- Árkalkulátor: munkák kosárba tétele mennyiséggel, becsült végösszeg, megrendelés
- Általános hibabejelentés, ha az ügyfél nem tudja, milyen munka kell
- Jogi oldalak: impresszum, adatkezelési tájékoztató, vásárlási feltételek, panaszkezelés

**Admin felület**

- Diszpécser pult négy füllel (Új → Folyamatban → Befejezve → Kuka), lapozással
- Jegy szerkesztése egyeztetés után: ügyféladatok, tételek, felülírható egységár, belső megjegyzés
- Módosítási napló: minden szerkesztésnél és státuszváltásnál rögzül, ki, mikor és mit változtatott
- Árlista kezelése: rejtett és archivált tételek. A jegyek a foglaláskori árat őrzik, egy későbbi árváltozás nem írja át őket
- Nyomtatható munkalap és jótállási jegy, a jegy adataival vagy üresen
- Belépési napló

## Technológia

| Terület | Eszköz |
|---|---|
| Keretrendszer | Next.js 16 (App Router, Server Components, Server Actions), React 19 |
| Nyelv | TypeScript |
| Adatbázis | PostgreSQL, Prisma 5 ORM, verziózott migrációk |
| Validáció | Zod 4, ugyanaz a séma a szerveren és a kliensen |
| Felület | Tailwind CSS 4, lucide-react ikonok |
| Hitelesítés | aláírt JWT session cookie (`jose`), scrypt jelszóhash |

Az éles változat Vercelen fut, az adatbázis Neon PostgreSQL.

## Biztonság

- **Jogosultság:** minden admin oldal és minden admin Server Action a `requireAdmin()` hívással kezd, ami az adatbázisból is ellenőrzi a felhasználót. A [proxy](src/proxy.ts) csak gyors előszűrés.
- **Session:** HS256-tal aláírt JWT httpOnly cookie-ban, 7 napos lejárattal. A cookie-ban csak azonosító és szerepkör van.
- **Belépés:** scrypt jelszóhash, időzítésbiztos összehasonlítás. 15 percen belül e-mail címenként 5, IP-címenként 10 sikertelen kísérlet után ideiglenes tiltás.
- **Beküldött adatok:** Zod validáció a szerveren. A megrendelt tételek árát mindig a szerver olvassa ki az árlistából, a kliens által küldött árat nem fogadja el.
- **Spam ellen:** csapdamező, minimális kitöltési idő, duplikátumszűrés, telefonszámonkénti napi limit.
- **HTTP fejlécek:** Content Security Policy és további biztonsági fejlécek ([next.config.ts](next.config.ts)).

## Helyi futtatás

Szükséges: **Node.js 20.9** vagy újabb, és egy **PostgreSQL** adatbázis (helyi telepítés vagy ingyenes felhős, például Neon).

1. Függőségek telepítése:
   ```bash
   npm install
   ```
2. Másold le a `.env.example` fájlt `.env` néven, és töltsd ki:
   - `DATABASE_URL` és `DIRECT_URL`: az adatbázis connection stringje. Helyi PostgreSQL-nél mindkettő ugyanaz. Neonnál a `DATABASE_URL` a pooleres (a hostnévben `-pooler` szerepel), a `DIRECT_URL` a pooler nélküli változat.
   - `SESSION_SECRET`: véletlen titok, például:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
     ```
   - `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`: az admin fiók belépési adatai (a jelszó legalább 12 karakter).
3. Adatbázis létrehozása és feltöltése:
   ```bash
   npx prisma migrate deploy
   npx prisma generate
   npx prisma db seed
   ```
4. Fejlesztői szerver indítása:
   ```bash
   npm run dev
   ```
   Az oldal a http://localhost:3000 címen érhető el, az admin felület a http://localhost:3000/bejelentkezes oldalon, a `SEED_ADMIN_*` adatokkal.

### Mintaadatok

Üres adatbázisba a seed kitalált mintaadatokat is betölt ([prisma/demoData.ts](prisma/demoData.ts)):

- 35 árlistatétel mind a 9 szakágban, köztük egy rejtett és egy archivált
- 8 jegy minden státuszban: kosaras megrendelés, hibabejelentés, több szakágat érintő kosár, egyeztetés után szerkesztett jegy naplóval, régebbi árat őrző lezárt jegy

Ha az adatbázisban már van árlista vagy jegy, a mintaadatok kimaradnak, így a seed újrafuttatása nem duplikál és nem ír felül semmit. Az admin jelszót is így lehet cserélni: írd át a `SEED_ADMIN_PASSWORD` értékét, és futtasd újra a `npx prisma db seed` parancsot.

## Útvonalak

| Útvonal | Leírás |
|---|---|
| `/` | Bemutatkozás, szakágak |
| `/felmeres` | Árkalkulátor és megrendelés, általános hibabejelentés |
| `/impresszum`, `/adatkezeles`, `/vasarlasi-feltetelek`, `/panaszkezeles` | Jogi oldalak |
| `/bejelentkezes` | Admin belépés |
| `/admin/dashboard` | Diszpécser pult |
| `/admin/jegyek/[id]` | Jegy szerkesztése, módosítási napló |
| `/admin/jegyek/[id]/munkalap`, `/admin/jegyek/[id]/jotallas` | A jegy nyomtatható munkalapja és jótállási jegye |
| `/admin/munkalap`, `/admin/jotallas` | Üres, kézzel kitölthető nyomtatványok |
| `/admin/katalogus` | Árlista kezelése |
| `/admin/szakagak` | Szakágak szövegei, sorrendje, láthatósága |
| `/admin/belepesek` | Belépési napló |

Az `/admin/*` útvonalak bejelentkezést igényelnek.

## Projekt felépítése

```
prisma/                 séma, migrációk, seed és mintaadatok
src/proxy.ts            /admin/* gyors cookie-ellenőrzés
src/lib/                üzleti logika: validáció, session, jogosultság, napló, spamszűrés, cégadatok
src/app/(public)/       nyilvános oldalak
src/app/admin/          admin felület
src/app/bejelentkezes/  belépés
src/components/         felületi komponensek, nyomtatványok
docs/                   rendszerleírás, adatvédelmi incidens eljárás
```

## Adatbázis séma módosítása

A projekt migrációkat használ (`db push` helyett), így a séma minden változása visszakövethető a `prisma/migrations` mappában.

```bash
npx prisma migrate dev --name rovid_leiras
```

Az éles környezetben a build futtatja le a még hiányzó migrációkat ([prisma/migrate-deploy.mjs](prisma/migrate-deploy.mjs)). Ezért a migrációnak visszafelé kompatibilisnek kell lennie: egy rövid ideig még a régi kód fut az új sémán.

## Parancsok

| Parancs | Leírás |
|---|---|
| `npm run dev` | Fejlesztői szerver |
| `npm run build` | Prisma kliens generálása és production build (Vercelen a migrációkat is lefuttatja) |
| `npm run start` | A production build futtatása |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Típusellenőrzés |
| `npx prisma studio` | Adatbázis böngésző |

## Dokumentáció

- [docs/attekintes.md](docs/attekintes.md): a rendszer részletes leírása (adatmodell, modulok, hivatkozások, biztonsági rétegek)
- [docs/adatvedelmi-incidens.md](docs/adatvedelmi-incidens.md): adatvédelmi incidens esetén követendő eljárás (vázlat)

## Fejlesztési folyamat

A fejlesztés feature ágakon zajlott, Pull Requesteken keresztül: `feature/*` → `dev` → `main`.
