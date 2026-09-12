import { PrismaClient } from '@prisma/client';
import DashboardClient from './DashboardClient';
import Link from 'next/link';
import { ListChecks } from 'lucide-react';

const prisma = new PrismaClient();

export default async function AdminDashboard() {
  
  // Lekérjük az ÖSSZES jegyet, ÉS hozzácsatoljuk a kosár tartalmát!
  const allTickets = await prisma.appointment.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: {
          serviceCatalog: true, // Ezzel tudjuk meg a munka nevét és egységét (pl. m2, db)
        },
      },
    },
  });

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Diszpécser Pult</h1>
            <p className="text-slate-500 mt-2">Felmérési és munkavégzési igények kezelése</p>
          </div>
          
          <Link 
            href="/admin/katalogus" 
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all"
          >
            <ListChecks size={20} />
            Árlista kezelése
          </Link>
        </header>
        
        <DashboardClient tickets={allTickets} />
        
      </div>
    </div>
  );
}