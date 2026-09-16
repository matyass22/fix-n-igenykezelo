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
    // A főoldalon ígért garancia pontos tartalma
    warrantyDetails: string;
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
    arbitrationBoard: { name: string; address: string; email: string; phone: string };
  };
  processors: { name: string; role: string; location: string }[];
  stats: CompanyStat[];
  projects: CompanyProject[];
  certificates: CompanyCertificate[];
};

export const COMPANY: Company = {
  name: 'Fix-N Karbantartás',
  legalName: 'Minta Márk EV',
  tagline: 'Megoldás egy helyen',
  guarantee: 'Munkáinkra garanciát vállalunk',
  taxNumber: '12345678-1-03',
  registrationNumber: '12345678',
  contact: {
    phone: '+36 30 123 4567',
    email: 'info@fixn.example',
    privacyEmail: 'adatvedelem@fixn.example',
    address: '6000 Kecskemét, Példa utca 1.',
    serviceArea: 'Kecskemét 100 km-es körzete',
    availability: 'Telefonon hétfőtől péntekig 8:00–16:00',
  },
  pricing: {
    vatNote: 'A vállalkozó alanyi adómentes, az árak áfát nem tartalmaznak.',
    materialNote: 'A becslés a munkadíjat tartalmazza, az anyagköltséget nem.',
    travelNote: 'Kecskeméten belül a kiszállás ingyenes, azon kívül 250 Ft/km.',
    surchargeNote: 'Vasárnapi munkavégzés esetén 5 000 Ft felár.',
  },
  legal: {
    effectiveDate: '',
    retentionUnrealized: '',
    retentionCompleted: '',
    warrantyDetails: '',
  },
  terms: {
    payment: '',
    cancellation: '',
    earlyStart: '',
    customerMaterial: '',
    acknowledgement: '',
  },
  complaints: {
    email: 'info@fixn.example',
    responseTime: '',
    arbitrationBoard: { name: '', address: '', email: '', phone: '' },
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
