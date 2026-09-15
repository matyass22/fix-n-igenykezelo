import 'server-only';
import { cache } from 'react';
import { ServiceCategory } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { CATEGORY_NAMES } from '@/lib/constants';

export type CategoryContent = {
  category: ServiceCategory;
  name: string;
  description: string | null;
  jobs: string[];
  sortOrder: number;
  showOnHome: boolean;
};

// Mind a 9 szakág az admin által megadott sorrendben. Ha egy szakágnak még nincs sora az adatbázisban,
// a kódbeli alapnév a tartalék, így a felület migráció nélküli környezetben sem esik szét
export const getCategories = cache(async (): Promise<CategoryContent[]> => {
  const rows = await prisma.serviceCategoryContent.findMany();
  const byCategory = new Map(rows.map((row) => [row.category, row]));

  return Object.values(ServiceCategory)
    .map((category, index) => {
      const row = byCategory.get(category);
      return {
        category,
        name: row?.name ?? CATEGORY_NAMES[category],
        description: row?.description ?? null,
        jobs: row?.jobs ?? [],
        sortOrder: row?.sortOrder ?? (index + 1) * 10,
        showOnHome: row?.showOnHome ?? true,
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'hu'));
});

// Szakág → megjelenített név. A kulcsok a szakágak sorrendjében állnak, így az Object.entries is ebben a sorrendben adja őket
export async function getCategoryNames(): Promise<Record<ServiceCategory, string>> {
  const categories = await getCategories();
  return Object.fromEntries(categories.map((category) => [category.category, category.name])) as Record<ServiceCategory, string>;
}
