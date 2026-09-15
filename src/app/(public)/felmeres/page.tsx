import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { getCategoryNames } from '@/lib/categories';
import RequestFlow from './RequestFlow';

export const metadata: Metadata = {
  title: 'Árkalkulátor és hibabejelentés',
};

export default async function FelmeresPage({ searchParams }: PageProps<'/felmeres'>) {
  // A searchParams olvasása kérésenkénti renderelést ad: így a kliens useSearchParams-a már szerveroldalon is
  // a valós URL-t (?mod=hiba, ?lepes=2) kapja, és az első HTML is a helyes módot mutatja
  await searchParams;

  // Csak a bekapcsolt szolgáltatások; a szakágnevek és a sorrendjük az admin beállítása szerint
  const [activeServices, categoryNames] = await Promise.all([
    prisma.serviceCatalog.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    }),
    getCategoryNames(),
  ]);

  return (
    <div className="bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
        <RequestFlow services={activeServices} categoryNames={categoryNames} />
      </div>
    </div>
  );
}
