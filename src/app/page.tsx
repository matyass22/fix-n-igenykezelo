"use client";

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Zap, Snowflake, Mountain, Trees, Calculator, ArrowRight, 
  ChevronDown, Home, Droplets, Wrench, Hammer, Paintbrush,
  CheckCircle2, X 
} from 'lucide-react';

// 1. Az új lebegő értesítés komponensünk
function SuccessNotification() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Ha az URL-ben ott van a siker paraméter
    if (searchParams.get('siker') === 'igaz') {
      setIsVisible(true);
      
      // Letisztítjuk az URL-t (eltüntetjük a ?siker=igaz részt), hogy ne ragadjon be
      router.replace('/', { scroll: false });
      
      // 5 másodperc múlva magától eltűnik
      const timer = setTimeout(() => setIsVisible(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [searchParams, router]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-50 animate-in slide-in-from-bottom-8 fade-in duration-500">
      <div className="bg-emerald-600 text-white p-4 md:p-5 rounded-2xl shadow-2xl flex items-start md:items-center gap-4">
        <CheckCircle2 size={28} className="text-emerald-200 flex-shrink-0" />
        <div>
          <h4 className="font-bold text-lg leading-tight">Sikeres beküldés!</h4>
          <p className="text-emerald-100 text-sm mt-1">Diszpécserünk hamarosan felveszi veled a kapcsolatot.</p>
        </div>
        <button 
          onClick={() => setIsVisible(false)} 
          className="ml-2 p-1 text-emerald-200 hover:text-white hover:bg-emerald-700 rounded-lg transition-colors"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const categories = [
    { 
      id: 'villany', 
      title: 'Villanyszerelés', 
      icon: Zap, 
      color: 'text-blue-600',
      bg: 'bg-blue-50',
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
      color: 'text-blue-600',
      bg: 'bg-blue-50',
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
      color: 'text-blue-600',
      bg: 'bg-blue-50',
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
      color: 'text-blue-600',
      bg: 'bg-blue-50',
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
      color: 'text-blue-600',
      bg: 'bg-blue-50',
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
      color: 'text-blue-600',
      bg: 'bg-blue-50',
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
      color: 'text-blue-600',
      bg: 'bg-blue-50',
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
      color: 'text-blue-600',
      bg: 'bg-blue-50',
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
      color: 'text-blue-600',
      bg: 'bg-blue-50',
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

  const half = Math.ceil(categories.length / 2);
  const leftColumnCategories = categories.slice(0, half);
  const rightColumnCategories = categories.slice(half);

  const toggleCategory = (id: string) => {
    setOpenCategory(openCategory === id ? null : id);
  };

  const CategoryCard = ({ cat }: { cat: typeof categories[0] }) => {
    const isOpen = openCategory === cat.id;
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all">
        <button 
          onClick={() => toggleCategory(cat.id)}
          className="w-full text-left p-5 flex items-center justify-between hover:bg-slate-50 transition-colors focus:outline-none"
        >
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${cat.bg} ${cat.color}`}>
              <cat.icon size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{cat.title}</h3>
          </div>
          <ChevronDown 
            size={20} 
            className={`text-slate-400 transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} 
          />
        </button>

        {isOpen && (
          <div className="px-5 pb-5 pt-2 border-t border-gray-50">
            <ul className="list-disc list-inside text-sm text-slate-600 space-y-2 ml-1">
              {cat.jobs.map((job, index) => (
                <li key={index} className="leading-relaxed">{job}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center relative">
      
      {/* Itt hívjuk meg az értesítést. A Suspense azért kell, mert URL paramétert olvasunk ki. */}
      <Suspense fallback={null}>
        <SuccessNotification />
      </Suspense>

      <div className="max-w-[1400px] w-full mx-auto px-6 py-12 md:py-24 grid grid-cols-1 xl:grid-cols-12 gap-10 xl:gap-16 items-start">
        
        {/* BAL OLDAL: Bemutatkozás */}
        <div className="xl:col-span-4 xl:sticky xl:top-24">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 mb-6 leading-tight">
            Fix-N Karbantartás
          </h1>
          <p className="text-lg text-slate-600 mb-10 leading-relaxed">
            Professzionális kivitelezés és karbantartás több szakágban. 
            Próbáld ki dinamikus szakértői rendszerünket: add meg a feladat részleteit, 
            és azonnali becslést adunk a várható költségekre, illetve a munka időtartamára!
          </p>
          
          <Link 
            href="/felmeres" 
            className="inline-flex items-center justify-center gap-3 w-full sm:w-auto px-8 py-4 text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg hover:shadow-xl transition-all"
          >
            <Calculator size={24} />
            Árkalkulátor indítása
            <ArrowRight size={20} className="ml-2" />
          </Link>
        </div>

        {/* JOBB OLDAL: Kétoszlopos Harmonika */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Vállalt Munkáink</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <div className="flex flex-col gap-4">
              {leftColumnCategories.map((cat) => (
                <CategoryCard key={cat.id} cat={cat} />
              ))}
            </div>
            <div className="flex flex-col gap-4">
              {rightColumnCategories.map((cat) => (
                <CategoryCard key={cat.id} cat={cat} />
              ))}
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}