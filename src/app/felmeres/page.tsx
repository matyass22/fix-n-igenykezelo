import { PrismaClient } from '@prisma/client';
import WizardClient from './WizardClient';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react'; // <-- Behoztuk a nyíl ikont

const prisma = new PrismaClient();

export default async function FelmeresPage() {
  // Csak azokat a szolgáltatásokat kérjük le, amik BE vannak kapcsolva (isActive: true)
  const activeServices = await prisma.serviceCatalog.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-4xl mx-auto px-6">
        
        {/* ================= ÚJ VISSZA GOMB ================= */}
        <div className="mb-6">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 font-bold transition-colors"
          >
            <ArrowLeft size={20} />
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
        <WizardClient services={activeServices} />
      </div>
    </div>
  );
}