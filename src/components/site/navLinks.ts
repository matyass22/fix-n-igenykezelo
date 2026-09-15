// A nyilvános oldal menüpontjai. Egy szándék, egy felirat: a gombok és a menü ugyanazt a szöveget használja
export const NAV_LINKS = [
  { href: '/#szakagak', label: 'Szakágak' },
  { href: '/felmeres', label: 'Árkalkulátor' },
  { href: '/felmeres?mod=hiba', label: 'Hiba bejelentése' },
  { href: '#kapcsolat', label: 'Kapcsolat' },
] as const;
