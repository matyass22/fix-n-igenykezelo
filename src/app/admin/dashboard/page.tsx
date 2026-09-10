import { PrismaClient } from '@prisma/client';
import DashboardClient from './DashboardClient';
import Link from 'next/link';
import { ListChecks } from 'lucide-react'; // Importáljuk az ikont

const prisma = new PrismaClient();

export default async function AdminDashboard() {
  
  // Lekérjük az ÖSSZES jegyet
  const allTickets = await prisma.appointment.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        
        {/* MÓDOSÍTOTT FEJLÉC: Flexboxszal egymás mellé raktuk a címet és a gombot */}
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Diszpécser Pult</h1>
            <p className="text-slate-500 mt-2">Felmérési és munkavégzési igények kezelése</p>
          </div>
          
          {/* ÚJ GOMB AZ ÁRLISTÁHOZ */}
          <Link 
            href="/admin/katalogus" 
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all"
          >
            <ListChecks size={20} />
            Árlista kezelése
          </Link>
        </header>
        
        {/* Átadjuk a lekérdezett adatokat a Kliens Komponensnek */}
        <DashboardClient tickets={allTickets} />
        
      </div>
    </div>
  );
}