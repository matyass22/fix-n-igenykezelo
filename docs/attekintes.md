# Fix-N: a rendszer áttekintése

Mi, miért és hogyan működik a weboldalon, mi mit használ, és mi hova hivatkozik.
Előbb a rövid összefoglaló, utána a részletes leírás.

---

# Rövid leírás

**Mi ez:** a Fix-N Karbantartás (Kecskemét és környéke) weboldala. Ebben a bemutató változatban a vállalkozó neve, az azonosítók és az elérhetőségek kitaláltak. Három része van:

1. **Nyilvános oldal**: bemutatkozás, szakágak, árkalkulátor, hibabejelentés és a jogi oldalak.
2. **Admin felület**: diszpécser pult a beérkezett igényekhez, jegyszerkesztés naplóval, árlista, szakágak, nyomtatható munkalap és jótállási jegy, belépési napló.
3. **Adatbázis**: Neon PostgreSQL, Prisma ORM-mel.

**Stack:** Next.js 16 (App Router, Server Components, Server Actions), React 19, TypeScript, Prisma 5, Zod 4, Tailwind 4, `jose` (JWT), `lucide-react` (ikonok). Hosting: Vercel. Adatbázis: Neon.

**Folyamat röviden:** az ügyfél a `/felmeres` oldalon munkákat tesz a kosárba, vagy szabad szöveggel hibát jelent be. A Server Action ellenőrzi az adatot, az árat a szerver veszi a katalógusból, és jegyet (`Appointment`) ment. Az admin belép, és a pulton végigviszi a jegyet: Új → Folyamatban → Befejezve → Kuka. Egyeztetés után szerkeszti, minden változás naplózódik. A végén munkalapot és jótállási jegyet nyomtat.

**Biztonság:** JWT session cookie, `requireAdmin()` minden admin oldalon és actionben, scrypt jelszóhash, belépéskorlátozás az adatbázisban, spamszűrés (csapdamező, kitöltési idő, napi limit), CSP és biztonsági fejlécek.

---

# Részletes leírás

## 1. Mappaszerkezet

```
prisma/            séma, migrációk, seed és mintaadatok, build-migráció
src/proxy.ts       /admin/* gyors cookie-ellenőrzés (Next 16-ban a middleware neve proxy)
src/lib/           üzleti logika, szerveroldali segédek
src/app/(public)/  nyilvános oldalak (közös fejléc és lábléc)
src/app/admin/     admin oldalak
src/app/bejelentkezes/  belépés
src/components/    site / ui / legal / worksheet komponensek
docs/              belső dokumentáció (ez a fájl, adatvédelmi incidens eljárás)
next.config.ts     biztonsági fejlécek, CSP
```

## 2. Adatmodell ([schema.prisma](../prisma/schema.prisma))

| Modell | Mire való | Kapcsolat |
|---|---|---|
| `User` | admin fiók (email, scrypt hash, role=ADMIN) | → `TicketEditLog` |
| `Appointment` | **jegy/igény**: ügyfél neve, telefonja, e-mailje, címe, leírás, szakág, státusz, `adminNote`, `originalTotal`, `editedAt` | → `AppointmentItem[]`, `TicketEditLog[]` |
| `ServiceCatalog` | **árlista** tétele: szakág, név, ár, egység, `isActive` (ügyfél látja-e), `isArchived` | ← `AppointmentItem` |
| `AppointmentItem` | kosártétel: mennyiség, `priceAtBooking` (befagyasztott ár) | jegy ↔ katalógus, a jegy törlésekor cascade |
| `TicketEditLog` | napló: ki, mikor, EDIT/STATUS, `changes` JSON (megjelenítésre kész szöveg) | user törlésekor SetNull, az `userEmail` pillanatkép megmarad |
| `ServiceCategoryContent` | szakág főoldali tartalma: név, leírás, munkalista, sorrend, `showOnHome` | kulcsa a `ServiceCategory` enum |
| `LoginAttempt` | minden belépési kísérlet (email, IP, siker) | szándékosan nincs FK-ja |

Enumok: `ServiceCategory` (9 fix szakág), `AppointmentStatus` (PENDING, IN_PROGRESS, COMPLETED, DELETED), `TicketLogAction`.

**Miért így:**

- A `priceAtBooking` azért kell, hogy egy későbbi árlista-módosítás ne írja át a régi jegyeket.
- A naplóban kész szöveg van, így olvasható marad akkor is, ha a tételt átnevezik vagy törlik.
- A szakágak köre fix (enum), csak a megjelenített szöveg szerkeszthető.

## 3. Közös könyvtár: `src/lib/`

| Fájl | Szerep | Ki használja |
|---|---|---|
| [prisma.ts](../src/lib/prisma.ts) | egyetlen PrismaClient (dev hot reloadnál is egy) | minden szerveroldali kód |
| [session.ts](../src/lib/session.ts) | HS256 JWT (`jose`), `session` cookie, 7 nap, httpOnly, lax | proxy, dal, belépés |
| [dal.ts](../src/lib/dal.ts) | `getCurrentAdmin()` (cookie + DB ellenőrzés, `cache`-elve), `requireAdmin()` | **minden** admin oldal és action |
| [password.ts](../src/lib/password.ts) | scrypt `salt:hash`, `timingSafeEqual` | belépés, seed |
| [loginGuard.ts](../src/lib/loginGuard.ts) | 15 perces ablak: emailenként 5, IP-nként 10 hiba után tiltás; napló 30 napig | belépés action |
| [spam.ts](../src/lib/spam.ts) | honeypot, minimum 3 mp kitöltési idő, 10 perces duplikátumszűrés, telefonszámonként napi 5 | `felmeres/actions.ts` |
| [validation.ts](../src/lib/validation.ts) | Zod sémák: `appointmentSchema`, `ticketUpdateSchema`, `serviceSchema`, `categoryContentSchema`, `loginSchema` | actionök, és a kliens is (ugyanaz a hibaüzenet) |
| [constants.ts](../src/lib/constants.ts) | tartalék szakágnevek, egységek, státusznevek, `isTicketEditable`, Ft- és dátumformázás (Europe/Budapest) | szinte minden |
| [categories.ts](../src/lib/categories.ts) | `getCategories()`: DB-tartalom, tartalékkal a `CATEGORY_NAMES`-re, sorrendezve | főoldal, felmérés, admin |
| [ticketLog.ts](../src/lib/ticketLog.ts) | `diffTicket()` (előtte/utána → változáslista), `statusChange`, `ticketLogEntry`, `parseLogChanges` | jegy- és dashboard actionök |
| [company.ts](../src/lib/company.ts) | **cégadatok egy helyen**: elérhetőség, adószám, árazási megjegyzések, jótállás (6 hó), ÁSZF-pontok, békéltető testület, adatfeldolgozók | fejléc, lábléc, főoldal, jogi oldalak, nyomtatványok |
| [types.ts](../src/lib/types.ts) | Prisma payload típusok (`TicketWithItems`, `DashboardTicket`) | admin |

## 4. Nyilvános rész: `src/app/(public)/`

A [layout.tsx](../src/app/(public)/layout.tsx) adja a kereteket: skip link, `SiteHeader`, `SiteFooter`. A gyökér [layout.tsx](../src/app/layout.tsx) tölti be a Barlow és Barlow Condensed betűtípust (`next/font`, saját hostról), és itt van a `lang="hu"` meg a metaadatok.

### `/` – főoldal ([page.tsx](../src/app/(public)/page.tsx))

- Hero: szlogen, „Árkalkulátor” és „Hiba bejelentése” gomb, kontaktkártya. Adatforrás: `COMPANY`.
- Szakágak: `getCategories()` → `ServiceList`, natív `<details>`, két oszlopban, JS nélkül is működik.
- Bizalmi blokkok (`TrustSections`): számok, referenciák, tanúsítványok. Élesben csak valós adattal jelennek meg, dev és preview környezetben helyőrző mutatja a helyüket (`SHOW_PLACEHOLDERS` a company.ts-ben, `VERCEL_ENV` alapján; a jogi oldalak is ezt használják).
- Záró felhívás.

### `/felmeres` – árkalkulátor és hibabejelentés

```
page.tsx (server)  → aktív katalógus + szakágnevek a DB-ből
  └ RequestFlow (client) → ?mod=hiba alapján mód; a kontaktadat módváltáskor is megmarad
      ├ EstimateWizard (WIZARD mód, 3 lépés: ?lepes=1|2|3, history.pushState)
      │   1. ServicePicker – szakágonként lenyitható; óra/alkalom egységnél ki/be kapcsolás, egyébként mennyiség
      │      CartSummary + PriceNotes (áfa, anyag, kiszállás, vasárnapi felár)
      │   2. ContactFields – név, telefon, e-mail (kötelező), cím, megjegyzés
      │   3. SummaryStep – áttekintés, szerkesztés gombok, küldés
      └ SimpleReportForm (SIMPLE mód) – szabad leírás (min. 10 karakter), opcionális szakág
```

- **Kosár:** a [useCart.ts](../src/app/(public)/felmeres/useCart.ts) `sessionStorage`-ban tárolja (`fixn-kosar`, csak ID → mennyiség), `useSyncExternalStore`-ral. Frissítés és vissza gomb után is megmarad, személyes adat nem kerül bele.
- **Lépésvédelem:** üres kosárral nincs 2–3. lépés, érvénytelen kontaktadattal nincs 3. lépés.
- **Kliensoldali validáció:** a [requestForm.ts](../src/app/(public)/felmeres/requestForm.ts) ugyanazt az `appointmentSchema`-t futtatja, mint a szerver. Hibánál `ErrorSummary` jelenik meg, linkekkel a hibás mezőkre.
- **Spam:** a [submitGuard.tsx](../src/app/(public)/felmeres/submitGuard.tsx) adja a honeypot mezőt (`ceges-weboldal`) és a kitöltési időt.
- **Beküldés:** [actions.ts](../src/app/(public)/felmeres/actions.ts) → `submitAppointment`:
  1. Botgyanúnál hamis „ok”-t ad vissza (nem ment, de a bot nem tudja meg, hogy kiszűrték).
  2. Zod-ellenőrzés.
  3. Duplikátumszűrés (ugyanaz a telefon és leírás 10 percen belül).
  4. Napi limit telefonszámonként.
  5. **Az árat a katalógusból veszi** (csak aktív, nem archivált tétel); a kliens árat nem is küld.
  6. Szakág: hibabejelentésnél az ügyfél választja, kosárnál csak akkor töltődik ki, ha minden tétel egy szakágba esik.
  7. Létrehozza az `Appointment`-et és az `AppointmentItem`-eket → `revalidatePath('/admin/dashboard')`.
- `/felmeres/sikeres`: köszönőoldal, `noindex`.

### Jogi oldalak

`/adatkezeles`, `/vasarlasi-feltetelek`, `/panaszkezeles`, `/impresszum`. Közös építőelemük a [LegalText.tsx](../src/app/(public)/_components/LegalText.tsx): ha egy adat hiányzik a `company.ts`-ből, dev környezetben helyőrző jelenik meg, élesben kimarad (kitalált adat nem kerülhet ki). A jogszabályi szövegek egy helyen vannak:

- [Warranty.tsx](../src/components/legal/Warranty.tsx): kellékszavatosság és jótállás (Ptk. 6:158–6:173., 249/2004. Korm. rendelet).
- [Withdrawal.tsx](../src/components/legal/Withdrawal.tsx): elállási tájékoztató és nyilatkozatminta (45/2014. Korm. rendelet).

Ezeket a vásárlási feltételek oldal és a nyomtatványok is használják, így a szövegek nem csúszhatnak szét.

## 5. Bejelentkezés és jogosultság

```
böngésző → /admin/*  ──► proxy.ts: van érvényes JWT? nincs → /bejelentkezes
                         (csak optimista szűrés, DB nélkül)
                    ──► oldal / action: await requireAdmin()
                         → JWT + DB: létezik a user és ADMIN? nem → redirect
```

- A **`requireAdmin()` a valódi védelem.** A Server Action önálló POST végpont, a proxy és a layout nem védi. Az admin layout navigáláskor nem fut újra, ezért nem is számít védelmi rétegnek.
- `login` action ([bejelentkezes/actions.ts](../src/app/bejelentkezes/actions.ts)), sorrendben:
  1. Zod-ellenőrzés.
  2. IP az `x-forwarded-for`-ból.
  3. **Korlát ellenőrzése a drága scrypt előtt.**
  4. Jelszó-ellenőrzés. Nem létező fióknál is lefut egy hash-elés, hogy a válaszidő ne árulja el, létezik-e az e-mail.
  5. Napló.
  6. Minden hibára ugyanaz az üzenet.
  7. Siker esetén: régi naplósorok törlése, session létrehozása, redirect a `/admin/dashboard`-ra.
- Admin fiók létrehozása: `npx prisma db seed` ([seed.ts](../prisma/seed.ts), a `SEED_ADMIN_*` env változókból, upsert).

## 6. Admin felület: `src/app/admin/`

Közös keret: [layout.tsx](../src/app/admin/layout.tsx) (`noindex`, a fejléc nyomtatáskor rejtve), [AdminNav](../src/app/admin/AdminNav.tsx), kijelentkezés gomb.

| Útvonal | Mit csinál | Adat / action |
|---|---|---|
| `/admin/dashboard?ful=uj\|folyamatban\|befejezve\|kuka&oldal=N` | Diszpécser pult: fülek darabszámmal (`groupBy`), oldalanként 20 jegy, `TicketCard`, státuszgombok | [actions.ts](../src/app/admin/dashboard/actions.ts): `updateTicketStatus`, `deleteTicket` (soft delete, kukába), `hardDeleteTicket` (csak a kukából, szerveroldalon is ellenőrizve) |
| `/admin/jegyek/[id]` | Jegy szerkesztése (csak PENDING és IN_PROGRESS állapotban): ügyféladatok, szakág, tételek (mennyiség és **felülírható egységár**), belső megjegyzés; alatta az előzmények (`TicketHistory`) | `updateTicket`: diff → ha nincs változás, nem ír semmit; első módosításkor rögzíti az `originalTotal`-t; **egy tranzakcióban**: tételek törlése és újra létrehozása, update státuszfeltétellel, naplósor |
| `/admin/jegyek/[id]/munkalap` | A jegy adataival kitöltött, nyomtatható munkalap | `WorkSheet` |
| `/admin/jegyek/[id]/jotallas` | A jegy adataival kitöltött jótállási jegy | `WarrantyCard` |
| `/admin/munkalap?sorok=N`, `/admin/jotallas?sorok=N` | Üres, kézzel kitölthető lapok (pl. sürgős kiszálláshoz) | `RowsForm` (GET űrlap) |
| `/admin/katalogus` | Árlista: új tétel, szerkesztés, ki/be kapcsolás, törlés | [actions.ts](../src/app/admin/katalogus/actions.ts): ha a tétel már szerepelt jegyen, **archiválja**, egyébként tényleg törli; revalidálja a `/felmeres` oldalt is |
| `/admin/szakagak` | Szakágak neve, leírása, munkalistája, sorrendje, láthatósága a főoldalon | `updateCategoryContent` (upsert) → `revalidatePath('/', 'layout')`, mert a név mindenhol megjelenik |
| `/admin/belepesek` | Az utolsó 100 belépési kísérlet | `LoginAttempt` |

**Jegy életútja:**

```
ügyfél beküld ─► PENDING ─► IN_PROGRESS ─► COMPLETED
                   │            │              │
                   └──── DELETED (kuka) ◄──────┘ ─► visszaállítás vagy végleges törlés
minden státuszváltás → TicketEditLog(STATUS); minden szerkesztés → TicketEditLog(EDIT)
```

## 7. Nyomtatványok: `src/components/worksheet/`

- **Munkalap** ([WorkSheet.tsx](../src/components/worksheet/WorkSheet.tsx)): 3 A4-es oldal.
  - 1. oldal: a szerződés (tételek, nyilatkozatok, aláírások).
  - 2–3. oldal: tájékoztató (elállás, szavatosság, jótállás, panasz, nyilatkozatminta).
  - Két példányban nyomtatandó, mert üzleten kívül kötött szerződésnél az ügyfélnek is jár egy aláírt példány.
- **Jótállási jegy** ([WarrantyCard.tsx](../src/components/worksheet/WarrantyCard.tsx)): szintén 3 oldal, a 249/2004. Korm. rendelet szerint.
- **Skálázás** ([SheetParts.tsx](../src/components/worksheet/SheetParts.tsx)): az előlapra 8 tételsor fér, a többi 30 soros pótlapokra kerül. Üres lapnál legfeljebb 200 sor kérhető, jegyből nyomtatva a tételek után legalább 2 üres sor marad.
- Közös keret: [PrintScreen.tsx](../src/components/worksheet/PrintScreen.tsx) (`kind: 'munkalap' | 'jotallas'`) adja a fejlécet, az útmutatót és a Nyomtatás gombot mind a négy nyomtatási oldalnak.
- A jegyből nyomtatott lapok adatait a [ticketSheet.ts](../src/components/worksheet/ticketSheet.ts) tölti be. A lap száma a jegy ID-jának utolsó 8 karaktere.
- Nyomtatáskor az `@page` margó 0 (`globals.css`), a fejléc pedig `print:hidden`.

## 8. UI-réteg

- `components/ui`:
  - `buttonClasses()`: egységes gombstílus `<button>`, `<Link>` és `<a>` elemre.
  - `Field`, `Input`, `Select`, `Textarea`: aria-kötésekkel.
  - `Card`, `PageHeader`, `EmptyState` (üres lista helyén), `SubmitButton` (küldés közben letiltja magát) és `PendingLabel` (pörgő ikonos felirat), `Wordmark` (betűkből épített FIX-N felirat).
- `components/site`: `SiteHeader` (a telefonszám mindig elérhető), `MobileMenu`, `SiteFooter`, `ServiceList`, `categoryIcons`, `navLinks` (`NAV_LINKS` a fejlécnek, `FOOTER_LINKS` a láblécnek).
- Színek a [globals.css](../src/app/globals.css) `@theme` blokkjában: `ink #0f2447`, `brand #1760d0`, `brand-soft`.
- Favicon generálva: [icon.tsx](../src/app/icon.tsx) és `apple-icon.tsx`, közös rajzolóval ([brandIcon.tsx](../src/components/ui/brandIcon.tsx), fehér „N” kék négyzetben). A `public/` mappa nincs: statikus fájlt az oldal nem szolgál ki. Az arculat (színek, betűk, ikonok) a cég szórólapját követi, ami a bemutató változatban nem szerepel, mert elérhetőségek vannak rajta.
- Akadálymentesítés: skip link, fókuszkezelés lépésváltáskor, hibaösszesítő, `aria-current`.

## 9. Biztonsági rétegek összesítve

| Réteg | Hol |
|---|---|
| CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, HSTS | [next.config.ts](../next.config.ts) |
| Admin útvonalak szűrése | [proxy.ts](../src/proxy.ts) + `requireAdmin()` |
| Bemenet-ellenőrzés | Zod, szerveroldalon mindig |
| Árhamisítás ellen | az árat a szerver olvassa ki a katalógusból |
| Brute force ellen | `loginGuard` (DB-alapú, mert a Vercel példányai között nincs közös memória) |
| Spam ellen | honeypot, kitöltési idő, duplikátumszűrés, napi limit |
| Versenyhelyzet | tranzakciók, státuszfeltétel a `where`-ben |
| Adatminimalizálás | a cookie-ban csak ID és szerepkör van; a kosárban nincs személyes adat |

## 10. Környezetek, build, deploy

- **Git:** `feature/*` → PR → `dev` → PR → `main`. A `main` az éles oldal, oda közvetlenül nem pusholunk.
- **Vercel:** a `main` Production, minden más ág Preview.
- **Neon:** két adatbázis-ág. A helyi gép és a Preview a `dev` ágat, a Production a `production` ágat használja.
- **Build:** `prisma generate` → [migrate-deploy.mjs](../prisma/migrate-deploy.mjs) (csak Vercelen fut, `prisma migrate deploy`, a `DIRECT_URL`-t használja, nem a poolert) → `next build`.
- **Env változók:** `DATABASE_URL` (pooleres), `DIRECT_URL`, `SESSION_SECRET`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`.
- **Migrációs szabály:** visszafelé kompatibilis legyen, mert a migráció a kód előtt fut. Oszlop törlése vagy átnevezése két külön élesítésben. Kockázatos migráció előtt mentés-ág a Neon `production` ágából.
- **Élesítés után** a `dev` adatbázis-ágat nem szabad újra a `production`-ből létrehozni: az éles ügyféladat a fejlesztői adatbázisba kerülne.
- **Seed:** [seed.ts](../prisma/seed.ts) létrehozza vagy frissíti az admin fiókot; üres adatbázisba (nincs árlista és jegy) a [demoData.ts](../prisma/demoData.ts) kitalált mintaadatait is betölti. Vercelen nem fut.

Helyi futtatás: [README.md](../README.md).

## 11. Hivatkozási térkép

```
company.ts ──► SiteHeader, SiteFooter, főoldal, jogi oldalak, Warranty/Withdrawal, WorkSheet/WarrantyCard, PriceNotes
constants.ts ──► categories.ts, ticketLog.ts, validation.ts, UI (státuszcímkék, formázás)
validation.ts ──► felmeres/actions + requestForm (kliens), admin actionök, bejelentkezés; közös típusok (ActionResult, FormState, FieldErrors)
categories.ts ──► főoldal, felmeres/page, dashboard, jegyszerkesztő, szakagak
session.ts ──► proxy.ts, dal.ts, bejelentkezes/actions
dal.ts ──► minden admin page.tsx és actions.ts
ticketLog.ts ──► dashboard/actions, jegyek/[id]/actions, TicketHistory
loginGuard.ts ──► bejelentkezes/actions, admin/belepesek
spam.ts ──► felmeres/actions, submitGuard
legal/* ──► vasarlasi-feltetelek, WorkSheet, WarrantyCard
worksheet/* ──► admin/munkalap, admin/jotallas, jegyek/[id]/munkalap|jotallas
```

## 12. Nyitott pontok a kódban

- `COMPANY.legal.effectiveDate` és `contact.website` üres, élesítés előtt ki kell tölteni.
- `stats`, `projects` és `certificates` üres, ezért a bizalmi blokkok élesben nem jelennek meg.
- Az [adatvedelmi-incidens.md](adatvedelmi-incidens.md) még vázlat, ügyvédi jóváhagyásra vár, az üzemeltető neve hiányzik.
