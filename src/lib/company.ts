// A cég adatai és a főoldal bizalmi blokkjai. Csak valós adat kerüljön ide!
// Üres mező vagy üres lista esetén élesben (Production) a blokk nem jelenik meg,
// fejlesztéskor és a dev előnézeten pedig helyőrző mutatja a helyét.
// Forrás: a cég szórólapja (public/fixn_logo.jpg) és a vállalkozó adatközlése.

export type CompanyStat = {
  value: string;
  label: string;
};

export type CompanyProject = {
  title: string;
  category: string;
  description: string;
  // Kép a public mappából, pl. src: '/munkak/kep.jpg'
  image?: { src: string; alt: string };
};

export type CompanyCertificate = {
  name: string;
  issuer?: string;
};

type Company = {
  name: string;
  // A vállalkozás hivatalos neve (lábléc, impresszum)
  legalName: string;
  tagline: string;
  guarantee: string;
  // Hatósági azonosítók az impresszumhoz
  taxNumber: string;
  registrationNumber: string;
  contact: {
    phone: string;
    email: string;
    // Adatvédelmi és panaszügyek címzettje (eltérhet az általános e-mailtől)
    privacyEmail: string;
    address: string;
    serviceArea: string;
    availability: string;
    // Mikor dolgoznak (a telefonos elérhetőségtől külön)
    workAvailability: string;
    // Közösségi oldal, ahol panaszt is lehet jelezni
    facebook: string;
    // A weboldal címe a nyomtatott munkalapra (pl. 'fixn-info.hu'). Üresen a munkalap nem ír címet
    website: string;
  };
  // Az árakra vonatkozó tények. Egy helyen, mert több oldalon is megjelennek
  pricing: {
    vatNote: string;
    materialNote: string;
    travelNote: string;
    surchargeNote: string;
  };
  // Jogi tartalom az impresszumhoz és az adatkezelési tájékoztatóhoz.
  // Üres mező esetén az oldalon fejlesztéskor helyőrző jelzi, élesben pedig kimarad a sor.
  // Élesítés előtt mindet ki kell tölteni!
  legal: {
    // Mettől hatályos a tájékoztató (pl. '2026. szeptember 16.')
    effectiveDate: string;
    // Meddig őrizzük a jegyeket
    retentionUnrealized: string;
    retentionCompleted: string;
    // A vállalt jótállás hónapokban (a munkalap, a jótállási jegy és a vásárlási feltételek is ezt írja).
    // A jótállás jogi tartalmát a src/components/legal/Warranty.tsx fogalmazza meg, egy helyen
    warrantyMonths: number;
  };
  // Akik technikailag hozzáférhetnek az ügyféladathoz
  // A vásárlási feltételek oldal nyitott pontjai. Üresen fejlesztéskor jelölés, élesben kimarad a szakasz
  terms: {
    payment: string;
    cancellation: string;
    earlyStart: string;
    customerMaterial: string;
    // Mennyi időn belül jelentkezünk a beküldött igényre
    acknowledgement: string;
  };
  // Panaszkezelés
  complaints: {
    email: string;
    responseTime: string;
    arbitrationBoard: { name: string; address: string; email: string; phone: string; web: string };
  };
  processors: { name: string; role: string; location: string }[];
  stats: CompanyStat[];
  projects: CompanyProject[];
  certificates: CompanyCertificate[];
};

// A 249/2004. Korm. rendelet szerint lakás-karbantartásra legalább 6 hónap jótállás kötelező
const WARRANTY_MONTHS = 6;

export const COMPANY: Company = {
  name: 'Fix-N Karbantartás',
  legalName: 'Minta Márk EV',
  tagline: 'Megoldás egy helyen',
  guarantee: `Munkáinkra ${WARRANTY_MONTHS} hónap jótállást vállalunk`,
  taxNumber: '12345678-1-03',
  registrationNumber: '12345678',
  contact: {
    phone: '+36 30 123 4567',
    email: 'info@fixn.example',
    privacyEmail: 'adatvedelem@fixn.example',
    address: '6000 Kecskemét, Példa utca 1.',
    serviceArea: 'Kecskemét 100 km-es körzete',
    availability: 'Hétköznap 0–24, hétvégén 7:00–22:00',
    workAvailability: 'Megbeszélés szerint',
    facebook: '',
    website: '',
  },
  pricing: {
    // Alanyi adómentesnél nincs áthárított áfa, ezért a feltüntetett összeghez nem adódik hozzá semmi.
    // A korábbi "az árak áfát nem tartalmaznak" megfogalmazás azt sugallta, hogy az áfa még rájön
    vatNote: 'A vállalkozó alanyi adómentes (AAM), így az árakat áfa nem terheli: a feltüntetett összeghez áfa nem adódik hozzá.',
    materialNote: 'A becslés a munkadíjat tartalmazza, az anyagköltséget nem.',
    travelNote: 'Kecskeméten belül a kiszállás ingyenes, azon kívül 250 Ft/km.',
    surchargeNote: 'Vasárnapi munkavégzés esetén 5 000 Ft felár.',
  },
  legal: {
    effectiveDate: '',
    retentionUnrealized: 'A beküldéstől számított 1 év.',
    retentionCompleted: 'A munka befejezésétől számított 5 év.',
    warrantyMonths: WARRANTY_MONTHS,
  },
  terms: {
    payment: 'A munkadíjat a munka elvégzése után kell fizetni, készpénzzel vagy átutalással. Egymillió forint feletti munkadíjnál a végösszeg 25 százaléka előlegként fizetendő. A számlát papíron, a helyszínen adjuk át.',
    cancellation: 'A megbeszélt munkát díjmentesen lemondhatja. Ha a lemondás a kiszállás vagy a helyszíni felmérés után történik, azok költségét felszámítjuk.',
    earlyStart: 'A 14 napon belüli kezdést a munkalapon jelölheti be, és aláírásával erősíti meg. Ugyanígy a munkalapon rögzítjük, ha kifejezetten sürgős javítás vagy karbantartás céljából kért minket a helyszínre. Az ezen felül, a helyszínen megrendelt többletmunkára az elállási és felmondási jog fennmarad.',
    customerMaterial: 'Az Ön által hozott anyagot beépítjük, de az anyag hibájára jótállást nem vállalunk. A munkavégzésre adott jótállást ez nem érinti.',
    acknowledgement: 'Beküldött igényére 24 órán belül visszajelzünk, a felmérésre és az árajánlatra 3 munkanapon belül reagálunk.',
  },
  complaints: {
    email: 'info@fixn.example',
    // A fogyasztóvédelmi törvény (1997. évi CLV. tv.) 17/A. §-a szerint az írásbeli panaszra
    // harminc napon belül kell érdemben válaszolni
    responseTime: 'Írásbeli panaszra a beérkezéstől számított 30 napon belül írásban, érdemben válaszolunk.',
    // 2024. január 1-től a Csongrád-Csanád vármegyei testület illetékes Csongrád-Csanád, Bács-Kiskun és Békés vármegyére is
    arbitrationBoard: {
      name: 'Csongrád-Csanád Vármegyei Békéltető Testület',
      address: '6721 Szeged, Párizsi krt. 8-12.',
      email: 'bekelteto.testulet@cskik.hu',
      phone: '+36 62 549 392 (kedden és csütörtökön 9 és 12 óra között)',
      web: 'https://www.bekeltetes-csongrad.hu',
    },
  },
  processors: [
    { name: 'Vercel Inc.', role: 'a weboldal tárhelye és futtatása', location: 'szerverek: Frankfurt (EU)' },
    { name: 'Neon Inc.', role: 'az adatbázis szolgáltatója', location: 'szerverek: Frankfurt (EU)' },
    { name: 'Google Ireland Ltd.', role: 'e-mail fiók az igények fogadásához', location: 'EU' },
  ],
  stats: [],
  projects: [],
  certificates: [],
};

// Hívható telefonszám a tel: linkekhez (szóközök nélkül)
export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
