import type { ServiceCategory } from '@prisma/client';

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
export const TOGGLE_UNITS: readonly string[] = ['óra', 'alkalom', 'kiszállás'];

const priceFormatter = new Intl.NumberFormat('hu-HU', { style: 'currency', currency: 'HUF', maximumFractionDigits: 0 });

export function formatPrice(price: number) {
  return priceFormatter.format(price);
}
