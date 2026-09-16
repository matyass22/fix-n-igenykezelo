import type { AppointmentStatus, ServiceCategory } from '@prisma/client';

// Alapnevek. A megjelenített nevet az admin szerkeszti (src/lib/categories.ts); ez csak tartalék,
// ha egy szakágnak még nincs sora az adatbázisban
export const CATEGORY_NAMES: Record<ServiceCategory, string> = {
  VILLANYSZERELES: 'Villanyszerelés',
  GEPESZET_VIZ: 'Víz- és Gépészet',
  ALPINTECHNIKA: 'Alpintechnika',
  SZERKEZETLAKATOLAS: 'Szerkezetlakatos munkák',
  KLIMATISZTITAS: 'Klímatisztítás',
  HAZMESTERI_KARBANTARTAS: 'Házmesteri karbantartás',
  KERTRENDEZES: 'Kertrendezés',
  FELUJITAS: 'Felújítás',
  BONTAS: 'Bontás',
};

export const UNITS = [
  { value: 'db', label: 'Darab (db)' },
  { value: 'kg', label: 'Kilogramm (kg)' },
  { value: 'm²', label: 'Négyzetméter (m²)' },
  { value: 'm³', label: 'Köbméter (m³)' },
  { value: 'fm', label: 'Folyóméter (fm)' },
  { value: 'óra', label: 'Óradíj' },
  { value: 'alkalom', label: 'Alkalom' },
  { value: 'egyéb', label: 'Egyéb' },
] as const;

export type Unit = (typeof UNITS)[number]['value'];

// Ezeknél az egységeknél nincs értelme a darabszámnak, a kosárban csak ki/be kapcsolhatók
export const TOGGLE_UNITS: readonly string[] = ['óra', 'alkalom'];

export const STATUS_NAMES: Record<AppointmentStatus, string> = {
  PENDING: 'Új igény',
  IN_PROGRESS: 'Folyamatban',
  COMPLETED: 'Befejezve',
  DELETED: 'Kukában',
};

// Lezárt és törölt jegy nem szerkeszthető
const EDITABLE_STATUSES: readonly AppointmentStatus[] = ['PENDING', 'IN_PROGRESS'];

export function isTicketEditable(status: AppointmentStatus) {
  return EDITABLE_STATUSES.includes(status);
}

const priceFormatter = new Intl.NumberFormat('hu-HU', { style: 'currency', currency: 'HUF', maximumFractionDigits: 0 });

export function formatPrice(price: number) {
  return priceFormatter.format(price);
}

// Rögzített időzóna: a szerver (Vercel) UTC-ben fut, így a szerveren és a böngészőben is ugyanaz az idő jelenik meg
const dateTimeFormatter = new Intl.DateTimeFormat('hu-HU', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Budapest',
});

export function formatDateTime(date: Date) {
  return dateTimeFormatter.format(date);
}
