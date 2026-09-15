import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import WizardClient from './WizardClient';

export const metadata: Metadata = {
  title: 'Árkalkulátor és hibabejelentés',
};

export default async function FelmeresPage({ searchParams }: PageProps<'/felmeres'>) {
  // A főoldali „Hiba bejelentése” gomb (?mod=hiba) egyből a bejelentő űrlapot nyitja
  const { mod } = await searchParams;
  const initialMode = mod === 'hiba' ? 'SIMPLE' : 'WIZARD';

  // Csak azokat a szolgáltatásokat kérjük le, amik BE vannak kapcsolva (isActive: true)
  const activeServices = await prisma.serviceCatalog.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-4xl mx-auto px-6">

        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-brand font-bold transition-colors"
          >
            <ArrowLeft size={20} aria-hidden="true" />
            Vissza a főoldalra
          </Link>
        </div>

        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Igénybejelentés</h1>
          <p className="text-lg text-slate-600">
            Válassza ki a szükséges munkákat, vagy küldjön egy általános hibabejelentést!
          </p>
        </header>

        {/* Itt hívjuk meg az interaktív varázslót */}
        <WizardClient services={activeServices} initialMode={initialMode} />
      </div>
    </div>
  );
}
