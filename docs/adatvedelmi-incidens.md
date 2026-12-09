

--NEM VÉGLEGESÍTETT, JOGI MEGERŐSÍTÉSRE VÁR (Edi)--


# Adatvédelmi incidens: mit csinálunk

Belső eljárás a Fix-N weboldalhoz és a hozzá tartozó adatbázishoz. Nem nyilvános oldal.
Vázlat, ügyvédi jóváhagyás nélkül. Kitöltendő részek: a felelősök neve és elérhetősége.

## Kik felelősek

| Szerep | Ki | Elérhetőség |
|---|---|---|
| Adatkezelő (dönt a bejelentésről) | Minta Márk EV | adatvedelem@fixn.example, +36 30 123 4567 |
| Üzemeltető (technikai lépések) | *kitöltendő* | *kitöltendő* |

## Mi számít incidensnek

Nem csak a betörés. Incidens minden olyan eset, ahol ügyféladat illetéktelenhez kerül, elveszik, vagy elérhetetlenné válik:

- valaki illetéktelenül belép az admin felületre, vagy erre utaló jel van;
- kiszivárog az admin jelszó, a `SESSION_SECRET`, vagy az adatbázis jelszava (például véletlenül feltöltött `.env` fájl);
- jegyek véletlenül vagy szándékosan törlődnek, és nincs meg a másolat;
- ügyféladat rossz címzetthez megy e-mailben;
- elveszik vagy ellopják a belépett telefont vagy laptopot;
- a Vercel vagy a Neon jelez biztonsági eseményt.

Ha bizonytalan, hogy incidens-e: kezeld incidensként, és utána döntsétek el.

## Első óra: elzárás

1. **Admin jelszó csere** a `/bejelentkezes` fiókhoz.
2. **Minden belépés érvénytelenítése:** a `SESSION_SECRET` cseréje a Vercelen és az újratelepítés. Ettől minden kiadott munkamenet azonnal érvénytelen lesz.
3. **Adatbázis jelszó cseréje** a Neonban, és az új `DATABASE_URL` és `DIRECT_URL` beírása a Vercelre.
4. **Hozzáférések átnézése:** kinek van belépése a GitHubhoz, a Vercelhez és a Neonhoz. A feleslegeseket törölni.
5. Ha kiszivárgott fájl okozta: a fájl eltávolítása, és a benne szereplő **összes** titok cseréje. A régi tartalom a git előzményében is ott marad.

## Első nap: mi történt pontosan

Nézd meg és írd le:

- **Vercel naplók:** mikor és honnan jöttek kérések az admin oldalakra.
- **Neon:** mikor módosult az adat, és van-e időpont, amire vissza lehet állítani.
- **Jegyek naplója (`TicketEditLog`):** ki és mikor módosított jegyet, melyik e-mail címmel.
- **Mennyi adat érintett:** hány jegy, és milyen mezők (név, telefon, cím, leírás).

Ha adat veszett el, a Neon időpont szerinti visszaállításával lehet korábbi állapotot visszahozni. Azt is írd fel, melyik időpontra állítottál vissza.

## 72 óra: bejelentés a hatóságnak

Az incidens észlelésétől számított **72 órán belül** be kell jelenteni a NAIH-nak, kivéve, ha valószínűsíthetően nem jár kockázattal az érintettekre.

- Bejelentés: naih.hu, online űrlapon.
- Ha a kockázat magas (például sok ügyfél neve, címe és telefonszáma került illetéktelenhez), **az érintetteket is tájékoztatni kell**, telefonon vagy e-mailben.
- A döntést és az indokát írásban rögzíteni kell akkor is, ha nem jelentünk be semmit.

## Amit minden esetről feljegyzünk

Elég egy táblázat, de legyen meg:

- mikor történt, és mikor vettük észre;
- mi történt, és hogyan derült ki;
- milyen adat és hány ember érintett;
- mit tettünk (elzárás, visszaállítás, jelszócsere);
- bejelentettük-e a NAIH-nak, mikor; ha nem, miért nem;
- tájékoztattuk-e az érintetteket.

Ezt a nyilvántartást a hatóság elkérheti.

## Megelőzés

- Kétlépcsős belépés a GitHubon, a Vercelen és a Neonban.
- Erős, máshol nem használt admin jelszó.
- Ügyféladat ne kerüljön magánfiókba: céges postafiókot használjunk.
- Csak annyi hozzáférés, amennyi kell; a régi hozzáféréseket zárjuk le.
- A `.env` fájl soha nem kerülhet a tárolóba.
- Belépési próbálkozások korlátozása az admin belépésnél. **Ez a védelem ma hiányzik.**
