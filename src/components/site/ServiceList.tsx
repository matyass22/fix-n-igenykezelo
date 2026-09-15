import type { ServiceCategory } from '@prisma/client';
import {
  ChevronDown, Droplets, Hammer, Home, Mountain, Paintbrush, Snowflake, Trees, Wrench, Zap, type LucideIcon,
} from 'lucide-react';

// A főoldali szakáglista. Átmenetileg itt van a tartalom; a szakágak szövege később az adatbázisba
// kerül, és az admin szerkeszti. A nevek a cég szórólapját követik.
type TradeContent = {
  category: ServiceCategory;
  title: string;
  icon: LucideIcon;
  jobs: string[];
};

const TRADES: TradeContent[] = [
  {
    category: 'HAZMESTERI_KARBANTARTAS',
    title: 'Házmesteri munkák, karbantartás',
    icon: Home,
    jobs: [
      'Ajtó beállítása, egyszerű zárcsere, kilincs csere',
      'Polcok felszerelése, bútor összeszerelés, képek, dekorációk felszerelése, TV falra szerelése',
      'Fürdő és konyha szilikonozás, fürdőszobai kiegészítők felszerelése, WC-ülőke csere, mosógép és mosogatógép szerelése',
      'Karnis felszerelése, nagyobb tükör felszerelése',
    ],
  },
  {
    category: 'VILLANYSZERELES',
    title: 'Villanyszerelés (gyenge és erős áram)',
    icon: Zap,
    jobs: [
      'Új elektromos hálózat kiépítése, kültéri konnektor, lámpatestek, világítási rendszerek telepítése',
      'Konnektor, kapcsolók, fali szerelvények cseréje, lámpatestek cseréje',
      'Elektromos főző- és sütőlap, villanysütő, villanybojler bekötése',
      'Klíma tápkör kialakítása',
      'Fi-relé és kismegszakító cseréje (1 és 3 fázisú)',
      '16 A és 32 A CEE ipari csatlakozó kiépítése, cseréje',
      'Új 3 fázisú áramkör és CEE kiépítése, 3 fázisú gép bekötése',
      'Elektromos autó töltő kiépítése, bekötése',
    ],
  },
  {
    category: 'GEPESZET_VIZ',
    title: 'Víz- és gépészeti munkák',
    icon: Droplets,
    jobs: [
      'Hibafeltárás',
      'Csaptelep, sarokszelep csere, mosdó, mosógép, mosogatógép bekötése kész kiállásra',
      'Radiátor és radiátorszelep csere, radiátor felszerelése kész kiállásra, villanybojler csere',
      'WC-tartály javítás, csere, WC-csésze csere, szifon cseréje',
      'Kerti csap csere',
    ],
  },
  {
    category: 'SZERKEZETLAKATOLAS',
    title: 'Szerkezetlakatolás',
    icon: Wrench,
    jobs: [
      'Fém ajtó és kapu zárszerkezetének javítása, zártszelvény szakasz cseréje',
      'Kisebb helyszíni hegesztés, kapupánt, zsanér és korlát javítása',
      'Kisebb szerkezet megerősítése, helyszíni darabolás és hegesztés',
      'Egyedi konzolok, tartók, keretek készítése, javítása',
      'Kiskapu, acélkorlát készítése, előtető acélvázának javítása',
    ],
  },
  {
    category: 'ALPINTECHNIKA',
    title: 'Alpin munkák',
    icon: Mountain,
    jobs: [
      'Helyszíni felmérés, konzultáció',
      'Homlokzati javítások, laza vakolat veszélytelenítése, repedések javítása',
      'Kisebb bádog- és ereszjavítás magasban, ereszcsatorna tisztítása',
      'Magasban lévő üvegfelületek, ablakok, tetőablakok tisztítása, karbantartása',
      'Galambriasztó rendszerek telepítése, madárháló felszerelése',
      'Tábla, reklámelem felszerelése',
      'Lámpatest, kisebb szerelvények felszerelése magasban',
      'Nagyobb homlokzati munkák',
    ],
  },
  {
    category: 'FELUJITAS',
    title: 'Kisebb felújítások',
    icon: Paintbrush,
    jobs: [
      'Beltéri festés 1-2 rétegben, glettelés, mélyalapozás',
      'Faljavítás, repedésjavítás, hálózás, takarás, maszkolás',
      'Régi festék, tapéta eltávolítása, fal előkészítése festéshez',
      'Hidegburkolás, nagylapos burkolás, laminált padló lerakása',
      'Szilikonozás',
      'Gipszkarton előtétfal, válaszfal, álmennyezet készítése, javítása',
      'Csődobozolás, gipszkarton hézagolás, bandázsolás',
    ],
  },
  {
    category: 'KERTRENDEZES',
    title: 'Fűnyírás, kertrendezés',
    icon: Trees,
    jobs: [
      'Fűnyírás 300 m²-ig, 700 m²-ig, 1500 m²-ig és afölött',
      'Erős gaz, magas és elhanyagolt fű nyírása, bozótirtás, fűkaszálás',
      'Bokrok metszése, kézi gyomlálás',
      'Általános udvar- és kertrendezés',
      'Elhanyagolt kert teljes rendbetétele',
      'Zöldhulladék zsákolása, elszállítása',
      'Tavaszi és őszi nagyrendezés',
    ],
  },
  {
    category: 'BONTAS',
    title: 'Bontás',
    icon: Hammer,
    jobs: [
      'Falicsempe, járólap, laminált padló, parketta, szőnyegpadló bontása',
      'Fali és mennyezeti vakolat, gipszkarton bontása',
      '6-10 cm-es tégla és Ytong válaszfal bontása',
      'Vastagabb fal, aljzatbeton bontása',
      'Nyílászáró és tok bontása',
      'WC, mosdó, mosogató, zuhanytálca, kád bontása',
      'Konyhabútor, beépített szekrény bontása',
      'Komplett konyha és fürdőszoba bontása',
      'Sitt és törmelék zsákolása, elszállítása, akár emeleti lakásból',
      'Konténer rendelése',
    ],
  },
  {
    category: 'KLIMATISZTITAS',
    title: 'Klímatisztítás',
    icon: Snowflake,
    jobs: [
      'Beltéri egységek tisztítása',
      'Kültéri egységek tisztítása',
      'Split beltéri egységek tisztítása',
      'Erősen szennyezett, régóta nem karbantartott klímák tisztítása',
    ],
  },
];

// Natív lenyitható sorok: JavaScript nélkül működik, billentyűzettel és képernyőolvasóval is.
// Két független oszlop, nem közös rács: rácsban a lenyitott elem az egész sort megnyújtaná,
// és a szomszéd oszlop elemei is lejjebb ugranának. Mobilon a két oszlop egymás alá kerül, így a sorrend megmarad
export function ServiceList() {
  const half = Math.ceil(TRADES.length / 2);
  const columns = [TRADES.slice(0, half), TRADES.slice(half)];

  return (
    <div className="grid items-start gap-x-10 md:grid-cols-2">
      {columns.map((column, columnIndex) => (
        <ul key={columnIndex} className="flex flex-col">
          {column.map(({ category, title, icon: Icon, jobs }) => (
            <li key={category} className="border-b border-slate-200">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 rounded-lg py-4 [&::-webkit-details-marker]:hidden">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold leading-snug text-ink">{title}</span>
                    <span className="block text-sm text-slate-600">{jobs.length} munkatípus</span>
                  </span>
                  <ChevronDown size={20} className="shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="mb-5 ml-15 list-disc space-y-1.5 text-slate-700 marker:text-brand">
                  {jobs.map((job) => (
                    <li key={job} className="leading-relaxed">{job}</li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
