import type { Metadata } from 'next';
import { Plus } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { UNITS } from '@/lib/constants';
import { getCategoryNames } from '@/lib/categories';
import { PageHeader } from '@/components/ui/PageHeader';
import { addService } from './actions';
import CatalogListClient from './CatalogListClient';

export const metadata: Metadata = {
  title: 'Árlista',
};

const inputClass = "w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-brand focus:ring-2 focus:ring-brand-ring";
const labelClass = "block text-xs font-bold text-slate-500 uppercase mb-1";

export default async function CatalogPage() {
  await requireAdmin();

  const [services, categoryNames] = await Promise.all([
    prisma.serviceCatalog.findMany({
      where: { isArchived: false },
      orderBy: { name: 'asc' },
    }),
    getCategoryNames(),
  ]);

  return (
    <>
      <PageHeader
        title="Árlista és katalógus"
        description="Itt kezelheted, hogy mikből válogathatnak az ügyfelek az árkalkulátorban."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-8">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Plus size={20} className="text-brand" aria-hidden="true" />
              Új tétel rögzítése
            </h2>

            <form action={addService} className="space-y-4">
              <div>
                <label htmlFor="uj-category" className={labelClass}>Kategória</label>
                <select id="uj-category" name="category" required className={inputClass}>
                  {Object.entries(categoryNames).map(([key, value]) => (
                    <option key={key} value={key}>{value}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="uj-name" className={labelClass}>Munka megnevezése</label>
                <input id="uj-name" type="text" name="name" required minLength={2} maxLength={150} placeholder="pl. Konnektor csere" className={inputClass} />
              </div>

              <div>
                <label htmlFor="uj-description" className={labelClass}>Megjegyzés / Extra infó (Opcionális)</label>
                <textarea id="uj-description" name="description" rows={2} maxLength={1000} placeholder="pl. Csak munkadíj, anyag nélkül" className={`${inputClass} resize-none`}></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="uj-price" className={labelClass}>Bruttó ár</label>
                  <input id="uj-price" type="number" name="price" required min="0" max="10000000" step="1" placeholder="3500" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="uj-unit" className={labelClass}>Egység</label>
                  <select id="uj-unit" name="unit" required defaultValue="db" className={inputClass}>
                    {UNITS.map((unit) => (
                      <option key={unit.value} value={unit.value}>{unit.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" className="w-full py-3 mt-4 bg-brand hover:bg-brand-hover text-white font-bold rounded-xl transition-colors flex justify-center items-center gap-2">
                <Plus size={20} aria-hidden="true" />
                Hozzáadás az árlistához
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <CatalogListClient services={services} categoryNames={categoryNames} />
        </div>

      </div>
    </>
  );
}
