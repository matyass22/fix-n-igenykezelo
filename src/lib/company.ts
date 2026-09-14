// A főoldal bizalmi blokkjainak adatai. Csak valós adat kerüljön ide!
// Üres mező vagy üres lista esetén élesben (Production) a blokk nem jelenik meg,
// fejlesztéskor és a dev előnézeten pedig helyőrző mutatja a helyét.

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
  contact: {
    phone: '',
    email: '',
    address: '',
    serviceArea: '',
    availability: '',
  },
  stats: [],
  projects: [],
  certificates: [],
};
