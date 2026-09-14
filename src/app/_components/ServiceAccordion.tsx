"use client";

import { useState } from 'react';
import {
  Zap, Snowflake, Mountain, Trees, ChevronDown, Home, Droplets, Wrench, Hammer, Paintbrush, type LucideIcon
} from 'lucide-react';

type Category = {
  id: string;
  title: string;
  icon: LucideIcon;
  jobs: string[];
};

const CATEGORIES: Category[] = [
  {
    id: 'villany',
    title: 'Villanyszerelés',
    icon: Zap,
    jobs: [
      'Új elektromos hálózat kiépítése, kültéri konnektor, lámpatestek, világítási rendszerek telepítése',
      'Konnektor, kapcsolók, fali szerelvények cseréje, lámpatestek cseréje',
      'Elektromos főző/sütőlap, villanysütő, villanybojler bekötése',
      'Klíma tápkör kialakítása',
      'Fi-relé és kismegszakító cseréje (1, 3 fázisú)',
      '16 A CEE, 32 A CEE ipari csatlakozó kiépítése, cseréje',
      'Új 3 fázisú áramkör + CEE kiépítése, 3 fázisú gép bekötése',
      'EV-töltő kiépítése, elektromos autó töltő bekötése',
    ]
  },
  {
    id: 'viz',
    title: 'Víz, gépészeti munkák',
    icon: Droplets,
    jobs: [
      'Hibafeltárási munkák',
      'Csaptelep, sarokszelep csere, mosdó, mosógép, mosogatógép bekötése kész kiállásra',
      'Radiátor csere, radiátorszelep csere, radiátor felszerelése kész kiállásra, villanybojler csere',
      'WC-tartály javítás, csere, WC-csésze csere, szifon cseréje',
      'Kerti csap csere'
    ]
  },
  {
    id: 'lakatos',
    title: 'Szerkezetlakatos, hegesztő munkák',
    icon: Wrench,
    jobs: [
      'Fém ajtó/kapu zárszerkezet javítása, zártszelvény szakasz cseréje',
      'Kisebb helyszíni hegesztés, kapupánt/zsanér javítás, korlát javítás/hegesztés',
      'Kisebb szerkezet megerősítés, helyszíni darabolás/hegesztés',
      'Egyedi konzolok, tartók, keretek készítése, javítása',
      'Kiskapu készítése, acélkorlát készítése, előtető acélváz javítása'
    ]
  },
  {
    id: 'alpin',
    title: 'Alpintechnika',
    icon: Mountain,
    jobs: [
      'Helyszíni felmérés, konzultáció',
      'Homlokzati javítások, laza vakolat veszélytelenítése, repedések javítása',
      'Kisebb bádog, ereszjavítás magasban, ereszcsatorna tisztítása',
      'Magasban lévő üvegfelületek, ablakok, tetőablakok tisztítása, karbantartása',
      'Galambriasztó rendszerek telepítése, madárháló felszerelése',
      'Tábla, reklámelem felszerelése',
      'Lámpatest, kisebb szerelvények felszerelése magasban',
      'Nagyobb homlokzati munka'
    ]
  },
  {
    id: 'hazmesterimunkak',
    title: 'Házmesteri munkák',
    icon: Home,
    jobs: [
      'Ajtó beállítása, egyszerű zárcsere, kilincs csere',
      'Polcok felszerelése, bútor összeszerelés, képek/dekorációk felszerelése, TV-konzol - TV falra szerelés',
      'Fürdő/konyha szilikonozás, fürdőszobai kiegészítők felszerelése, WC ülőke csere, mosógép/mosogatógép szerelése',
      'Karnis felszerelése, nagyobb tükör felszerelése'
    ]
  },
  {
    id: 'kert',
    title: 'Kerti munkák',
    icon: Trees,
    jobs: [
      'Fűnyírás 0-300 m², 300-700 m², 700-1500 m², 1500 m² felett',
      'Erős gaz, magas és elhanyagolt fű nyírás, bozótirtás, fűkaszálás',
      'Bokrok metszése, kézi gyomlálás',
      'Általános udvar, kertrendezés',
      'Elhanyagolt kert teljes rendbetétele',
      'Zöldhulladék zsákolása, elszállítása',
      'Tavaszi, őszi nagyrendezés'
    ]
  },
  {
    id: 'klima',
    title: 'Klímatisztítás és karbantartás',
    icon: Snowflake,
    jobs: [
      'Beltéri egységek tisztítása',
      'Kültéri egységek tisztítása',
      'Split beltéri egységek tisztítása',
      'Erősen szennyezett, régóta nem karbantartott klímák tisztítása'
    ]
  },
  {
    id: 'felujitas',
    title: 'Felújítási munkák',
    icon: Paintbrush,
    jobs: [
      '1-2 rétegben beltéri festés, glettelés, mélyalapozás',
      'Faljavítások, repedésjavítás, hálózás, takarás, maszkolás',
      'Régi festék, tapéta eltávolítása, fal előkészítése festéshez',
      'Hidegburkolás, nagylapos burkolás, laminált padló lerakás',
      'Szilikonozás',
      'Gipszkarton előtét, válaszfal, álmennyezet készítése, javítása',
      'Csődobozolás, gipszkarton hézagolás, bandázsolás'
    ]
  },
  {
    id: 'bontas',
    title: 'Bontási munkák',
    icon: Hammer,
    jobs: [
      'Falicsempe, járólap, laminált padló, parketta, szőnyegpadló bontása',
      'Fali, mennyezeti vakolat, gipszkarton bontása',
      '6-10 cm tégla, Ytong válaszfal bontása',
      'Vastagabb fal, aljzatbeton bontása',
      'Nyílászáró, tok bontása',
      'WC, mosdó, mosogató, zuhanytálca kád bontása',
      'Konyhabútor, beépített szekrény bontása',
      'Komplett konyha, fürdőszoba bontása',
      'Sitt és törmelék zsákolása, elszállítása, akár emeleti lakásból',
      'Konténer rendelése'
    ]
  }
];

// A ServiceAccordion-ön kívül van: belül definiálva minden rendereléskor új komponens jönne létre,
// és lenyitáskor elveszne a billentyűzetes fókusz
function CategoryCard({ cat, isOpen, onToggle }: { cat: Category; isOpen: boolean; onToggle: () => void }) {
  const panelId = `kategoria-${cat.id}`;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="w-full text-left p-5 flex items-center justify-between hover:bg-slate-50 transition-colors"
        >
          <span className="flex items-center gap-4">
            <span className="p-3 rounded-lg bg-brand-soft text-brand">
              <cat.icon size={24} aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold text-slate-900">{cat.title}</span>
          </span>
          <ChevronDown
            size={20}
            aria-hidden="true"
            className={`text-slate-500 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </h3>

      {isOpen && (
        <div id={panelId} className="px-5 pb-5 pt-3 border-t border-slate-100 animate-fade-in">
          <ul className="list-disc list-inside text-slate-600 space-y-2 ml-1 marker:text-brand">
            {cat.jobs.map((job, index) => (
              <li key={index} className="leading-relaxed">{job}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function ServiceAccordion() {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const half = Math.ceil(CATEGORIES.length / 2);
  const columns = [CATEGORIES.slice(0, half), CATEGORIES.slice(half)];

  const toggleCategory = (id: string) => {
    setOpenCategory(prev => (prev === id ? null : id));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      {columns.map((column, columnIndex) => (
        <div key={columnIndex} className="flex flex-col gap-4">
          {column.map((cat) => (
            <CategoryCard key={cat.id} cat={cat} isOpen={openCategory === cat.id} onToggle={() => toggleCategory(cat.id)} />
          ))}
        </div>
      ))}
    </div>
  );
}
