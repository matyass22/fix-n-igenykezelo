import type { ServiceCategory } from '@prisma/client';
import {
  Droplets, Hammer, Home, Mountain, Paintbrush, Snowflake, Trees, Wrench, Zap, type LucideIcon,
} from 'lucide-react';

// Szakágonként egy ikon (a szórólap piktogramjaihoz igazodva). A szakágak köre fix, ezért az ikon kódban marad
export const CATEGORY_ICONS: Record<ServiceCategory, LucideIcon> = {
  HAZMESTERI_KARBANTARTAS: Home,
  VILLANYSZERELES: Zap,
  GEPESZET_VIZ: Droplets,
  SZERKEZETLAKATOLAS: Wrench,
  ALPINTECHNIKA: Mountain,
  FELUJITAS: Paintbrush,
  KERTRENDEZES: Trees,
  BONTAS: Hammer,
  KLIMATISZTITAS: Snowflake,
};
