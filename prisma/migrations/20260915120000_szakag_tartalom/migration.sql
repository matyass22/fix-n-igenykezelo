-- CreateTable
CREATE TABLE "ServiceCategoryContent" (
    "category" "ServiceCategory" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "jobs" TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "showOnHome" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceCategoryContent_pkey" PRIMARY KEY ("category")
);

-- Kezdőtartalom: a korábban kódban tárolt szakágszövegek, a szórólap neveivel és sorrendjével.
-- A migrációban van, hogy minden környezet (dev, production) automatikusan megkapja; a db seed Vercelen nem fut.
-- ON CONFLICT: ha egy sor már létezik, nem írjuk felül az admin által szerkesztett tartalmat.
INSERT INTO "ServiceCategoryContent" ("category", "name", "description", "jobs", "sortOrder", "showOnHome", "updatedAt") VALUES
('HAZMESTERI_KARBANTARTAS', 'Házmesteri munkák, karbantartás', NULL, ARRAY[
  'Ajtó beállítása, egyszerű zárcsere, kilincs csere',
  'Polcok felszerelése, bútor összeszerelés, képek, dekorációk felszerelése, TV falra szerelése',
  'Fürdő és konyha szilikonozás, fürdőszobai kiegészítők felszerelése, WC-ülőke csere, mosógép és mosogatógép szerelése',
  'Karnis felszerelése, nagyobb tükör felszerelése'
], 10, true, CURRENT_TIMESTAMP),
('VILLANYSZERELES', 'Villanyszerelés (gyenge és erős áram)', NULL, ARRAY[
  'Új elektromos hálózat kiépítése, kültéri konnektor, lámpatestek, világítási rendszerek telepítése',
  'Konnektor, kapcsolók, fali szerelvények cseréje, lámpatestek cseréje',
  'Elektromos főző- és sütőlap, villanysütő, villanybojler bekötése',
  'Klíma tápkör kialakítása',
  'Fi-relé és kismegszakító cseréje (1 és 3 fázisú)',
  '16 A és 32 A CEE ipari csatlakozó kiépítése, cseréje',
  'Új 3 fázisú áramkör és CEE kiépítése, 3 fázisú gép bekötése',
  'Elektromos autó töltő kiépítése, bekötése'
], 20, true, CURRENT_TIMESTAMP),
('GEPESZET_VIZ', 'Víz- és gépészeti munkák', NULL, ARRAY[
  'Hibafeltárás',
  'Csaptelep, sarokszelep csere, mosdó, mosógép, mosogatógép bekötése kész kiállásra',
  'Radiátor és radiátorszelep csere, radiátor felszerelése kész kiállásra, villanybojler csere',
  'WC-tartály javítás, csere, WC-csésze csere, szifon cseréje',
  'Kerti csap csere'
], 30, true, CURRENT_TIMESTAMP),
('SZERKEZETLAKATOLAS', 'Szerkezetlakatolás', NULL, ARRAY[
  'Fém ajtó és kapu zárszerkezetének javítása, zártszelvény szakasz cseréje',
  'Kisebb helyszíni hegesztés, kapupánt, zsanér és korlát javítása',
  'Kisebb szerkezet megerősítése, helyszíni darabolás és hegesztés',
  'Egyedi konzolok, tartók, keretek készítése, javítása',
  'Kiskapu, acélkorlát készítése, előtető acélvázának javítása'
], 40, true, CURRENT_TIMESTAMP),
('ALPINTECHNIKA', 'Alpin munkák', NULL, ARRAY[
  'Helyszíni felmérés, konzultáció',
  'Homlokzati javítások, laza vakolat veszélytelenítése, repedések javítása',
  'Kisebb bádog- és ereszjavítás magasban, ereszcsatorna tisztítása',
  'Magasban lévő üvegfelületek, ablakok, tetőablakok tisztítása, karbantartása',
  'Galambriasztó rendszerek telepítése, madárháló felszerelése',
  'Tábla, reklámelem felszerelése',
  'Lámpatest, kisebb szerelvények felszerelése magasban',
  'Nagyobb homlokzati munkák'
], 50, true, CURRENT_TIMESTAMP),
('FELUJITAS', 'Kisebb felújítások', NULL, ARRAY[
  'Beltéri festés 1-2 rétegben, glettelés, mélyalapozás',
  'Faljavítás, repedésjavítás, hálózás, takarás, maszkolás',
  'Régi festék, tapéta eltávolítása, fal előkészítése festéshez',
  'Hidegburkolás, nagylapos burkolás, laminált padló lerakása',
  'Szilikonozás',
  'Gipszkarton előtétfal, válaszfal, álmennyezet készítése, javítása',
  'Csődobozolás, gipszkarton hézagolás, bandázsolás'
], 60, true, CURRENT_TIMESTAMP),
('KERTRENDEZES', 'Fűnyírás, kertrendezés', NULL, ARRAY[
  'Fűnyírás 300 m²-ig, 700 m²-ig, 1500 m²-ig és afölött',
  'Erős gaz, magas és elhanyagolt fű nyírása, bozótirtás, fűkaszálás',
  'Bokrok metszése, kézi gyomlálás',
  'Általános udvar- és kertrendezés',
  'Elhanyagolt kert teljes rendbetétele',
  'Zöldhulladék zsákolása, elszállítása',
  'Tavaszi és őszi nagyrendezés'
], 70, true, CURRENT_TIMESTAMP),
('BONTAS', 'Bontás', NULL, ARRAY[
  'Falicsempe, járólap, laminált padló, parketta, szőnyegpadló bontása',
  'Fali és mennyezeti vakolat, gipszkarton bontása',
  '6-10 cm-es tégla és Ytong válaszfal bontása',
  'Vastagabb fal, aljzatbeton bontása',
  'Nyílászáró és tok bontása',
  'WC, mosdó, mosogató, zuhanytálca, kád bontása',
  'Konyhabútor, beépített szekrény bontása',
  'Komplett konyha és fürdőszoba bontása',
  'Sitt és törmelék zsákolása, elszállítása, akár emeleti lakásból',
  'Konténer rendelése'
], 80, true, CURRENT_TIMESTAMP),
('KLIMATISZTITAS', 'Klímatisztítás', NULL, ARRAY[
  'Beltéri egységek tisztítása',
  'Kültéri egységek tisztítása',
  'Split beltéri egységek tisztítása',
  'Erősen szennyezett, régóta nem karbantartott klímák tisztítása'
], 90, true, CURRENT_TIMESTAMP)
ON CONFLICT ("category") DO NOTHING;
