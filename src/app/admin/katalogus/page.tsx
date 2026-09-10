import { PrismaClient, ServiceCategory } from '@prisma/client';
import { Plus, Trash2, Power, PowerOff, ListChecks } from 'lucide-react';
import Link from 'next/link';
import { addService, deleteService, toggleService } from './actions';

const prisma = new PrismaClient();

// Segédfüggvény a kategóriák szép magyar nevéhez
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
  // Lekérjük az összes szolgáltatást, név szerint sorba rendezve
  const services = await prisma.serviceCatalog.findMany({
    orderBy: { name: 'asc' },
  });

  // Csoportosítjuk a szolgáltatásokat kategóriák szerint, hogy szép legyen a lista
  const groupedServices = services.reduce((acc, service) => {
    if (!acc[service.category]) acc[service.category] = [];
    acc[service.category].push(service);
    return acc;
  }, {} as Record<string, typeof services>);

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        
        {/* FEJLÉC ÉS NAVIGÁCIÓ */}
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Árlista és Katalógus</h1>
            <p className="text-slate-500 mt-2">Itt kezelheted, hogy mikből válogathatnak az ügyfelek az árkalkulátorban.</p>
          </div>
          <Link 
            href="/admin/dashboard" 
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-colors"
          >
            <ListChecks size={20} />
            Vissza a Diszpécser Pultra
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* BAL OLDAL: ÚJ SZOLGÁLTATÁS HOZZÁADÁSA */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 sticky top-8">
              <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Plus size={20} className="text-blue-600" />
                Új tétel rögzítése
              </h2>
              
              <form action={addService} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Kategória</label>
                  <select 
                    name="category" 
                    required 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  >
                    {Object.entries(categoryNames).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Munka megnevezése</label>
                  <input 
                    type="text" 
                    name="name" 
                    required 
                    placeholder="pl. Konnektor csere"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Megjegyzés (Opcionális)</label>
                  <textarea 
                    name="description" 
                    rows={2}
                    placeholder="pl. Csak munkadíj, anyag nélkül"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Bruttó ár (HUF)</label>
                  <input 
                    type="number" 
                    name="price" 
                    required 
                    min="0"
                    placeholder="pl. 3500"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full py-3 mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all flex justify-center items-center gap-2"
                >
                  <Plus size={20} />
                  Hozzáadás az árlistához
                </button>
              </form>
            </div>
          </div>

          {/* JOBB OLDAL: MEGLÉVŐ TÉTELEK LISTÁJA */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {Object.keys(groupedServices).length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-300 text-center flex flex-col items-center">
                <ListChecks size={48} className="text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-slate-700">Az árlista jelenleg üres</h3>
                <p className="text-slate-500 mt-2">Kezdd el feltölteni a bal oldali űrlap segítségével!</p>
              </div>
            ) : (
              // Kategóriánként végigmegyünk és kirajzoljuk a dobozokat
              Object.entries(groupedServices).map(([category, items]) => (
                <div key={category} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-slate-800 px-6 py-4">
                    <h3 className="text-white font-bold text-lg">
                      {categoryNames[category as ServiceCategory]}
                    </h3>
                  </div>
                  
                  <div className="divide-y divide-slate-100">
                    {items.map(item => (
                      <div key={item.id} className={`p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-slate-50 ${!item.isActive ? 'opacity-50' : ''}`}>
                        
                        <div className="flex-1">
                          <h4 className={`font-bold text-slate-900 ${!item.isActive ? 'line-through' : ''}`}>
                            {item.name}
                          </h4>
                          
                          {/* Megjegyzés megjelenítése, ha van */}
                          {item.description && (
                            <p className="text-sm text-slate-500 mt-0.5">
                              {item.description}
                            </p>
                          )}
                          
                          <p className="text-blue-600 font-extrabold mt-1">
                            {new Intl.NumberFormat('hu-HU', { style: 'currency', currency: 'HUF', maximumFractionDigits: 0 }).format(item.price)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Ki/Be kapcsoló gomb */}
                          <form action={toggleService}>
                            <input type="hidden" name="id" value={item.id} />
                            <input type="hidden" name="isActive" value={item.isActive.toString()} />
                            <button 
                              type="submit" 
                              title={item.isActive ? "Szolgáltatás kikapcsolása" : "Szolgáltatás bekapcsolása"}
                              className={`p-2 rounded-lg transition-colors ${item.isActive ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
                            >
                              {item.isActive ? <PowerOff size={18} /> : <Power size={18} />}
                            </button>
                          </form>

                          {/* Törlés gomb */}
                          <form action={deleteService}>
                            <input type="hidden" name="id" value={item.id} />
                            <button 
                              type="submit" 
                              title="Törlés"
                              className="p-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </form>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
}