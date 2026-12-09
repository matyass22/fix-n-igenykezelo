// A nyilvános oldal menüpontjai. Egy szándék, egy felirat: a gombok és a menü ugyanazt a szöveget használja
export const NAV_LINKS = [
  { href: '/#szakagak', label: 'Szakágak' },
  { href: '/felmeres', label: 'Árkalkulátor' },
  { href: '/felmeres?mod=hiba', label: 'Hiba bejelentése' },
  { href: '#kapcsolat', label: 'Kapcsolat' },
] as const;

// A lábléc menüje: a főmenü (a Kapcsolat nélkül, mert a lábléc maga a kapcsolat) és a jogi oldalak
export const FOOTER_LINKS = [
  ...NAV_LINKS.filter((link) => link.href !== '#kapcsolat'),
  { href: '/vasarlasi-feltetelek', label: 'Vásárlási feltételek' },
  { href: '/panaszkezeles', label: 'Panaszkezelés' },
  { href: '/impresszum', label: 'Impresszum' },
  { href: '/adatkezeles', label: 'Adatkezelési tájékoztató' },
];
