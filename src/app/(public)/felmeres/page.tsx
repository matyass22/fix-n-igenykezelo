import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { getCategoryNames } from '@/lib/categories';
import WizardClient from './WizardClient';

export const metadata: Metadata = {
  title: 'Árkalkulátor és hibabejelentés',
};

export default async function FelmeresPage({ searchParams }: PageProps<'/felmeres'>) {
  // A főoldali „Hiba bejelentése” gomb (?mod=hiba) egyből a bejelentő űrlapot nyitja
  const { mod } = await searchParams;
  const initialMode = mod === 'hiba' ? 'SIMPLE' : 'WIZARD';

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
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold md:text-5xl">Igénybejelentés</h1>
          <p className="mt-3 text-lg text-slate-700">
            Válassza ki a szükséges munkákat, vagy küldjön általános hibabejelentést.
          </p>
        </header>

        {/* Itt hívjuk meg az interaktív varázslót */}
        <WizardClient services={activeServices} categoryNames={categoryNames} initialMode={initialMode} />
      </div>
    </div>
  );
}
