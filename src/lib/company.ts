// A cég adatai és a főoldal bizalmi blokkjai. Csak valós adat kerüljön ide!
// Üres mező vagy üres lista esetén élesben (Production) a blokk nem jelenik meg,
// fejlesztéskor és a dev előnézeten pedig helyőrző mutatja a helyét.
// Forrás: a cég szórólapja (public/fixn_logo.jpg).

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
  // A vállalkozás hivatalos neve (lábléc)
  legalName: string;
  tagline: string;
  guarantee: string;
  contact: {
    phone: string;
    email: string;
    address: string;
    serviceArea: string;
    availability: string;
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
  contact: {
    phone: '+36 30 123 4567',
    email: 'info@fixn.example',
    address: '',
    serviceArea: 'Kecskemét és környéke',
    availability: '',
  },
  stats: [],
  projects: [],
  certificates: [],
};

// Hívható telefonszám a tel: linkekhez (szóközök nélkül)
export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
