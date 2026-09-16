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
  stats: [],
  projects: [],
  certificates: [],
};

// Hívható telefonszám a tel: linkekhez (szóközök nélkül)
export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
