import { PrismaClient, ServiceCategory } from '@prisma/client';
import { Plus, ListChecks } from 'lucide-react';
import Link from 'next/link';
import { addService } from './actions';
import CatalogListClient from './CatalogListClient';

const prisma = new PrismaClient();

const categoryNames: Record<ServiceCategory, string> = {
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

export default async function CatalogPage() {
  const services = await prisma.serviceCatalog.findMany({
    orderBy: { name: 'asc' },
  });

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Árlista és Katalógus</h1>
            <p className="text-slate-500 mt-2">Itt kezelheted, hogy mikből válogathatnak az ügyfelek az árkalkulátorban.</p>
          </div>
          <Link href="/admin/dashboard" className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-colors">
            <ListChecks size={20} />
            Vissza a Diszpécser Pultra
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 sticky top-8">
              <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Plus size={20} className="text-blue-600" />
                Új tétel rögzítése
              </h2>
              
              <form action={addService} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Kategória</label>
                  <select name="category" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                    {Object.entries(categoryNames).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Munka megnevezése</label>
                  <input type="text" name="name" required placeholder="pl. Konnektor csere" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Megjegyzés / Extra infó (Opcionális)</label>
                  <textarea name="description" rows={2} placeholder="pl. Csak munkadíj, anyag nélkül" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none"></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Bruttó ár</label>
                    <input type="number" name="price" required min="0" placeholder="3500" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Egység</label>
                    <select 
                      name="unit" 
                      required 
                      defaultValue="db" 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    >
                            <option value="db">Darab (db)</option>
                            <option value="kg">Kilogramm (kg)</option>
                            <option value="m²">Négyzetméter (m²)</option>
                            <option value="m³">Köbméter (m³)</option>
                            <option value="fm">Folyóméter (fm)</option>
                            <option value="óra">Óradíj</option>
                            <option value="alkalom">Alkalom / Fix ár</option>

                    </select>
                  </div>
                </div>

                <button type="submit" className="w-full py-3 mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all flex justify-center items-center gap-2">
                  <Plus size={20} />
                  Hozzáadás az árlistához
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <CatalogListClient services={services} categoryNames={categoryNames} />
          </div>
          
        </div>
      </div>
    </div>
  );
}