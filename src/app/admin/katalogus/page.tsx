import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, ListChecks } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { CATEGORY_NAMES, UNITS } from '@/lib/constants';
import { addService } from './actions';
import CatalogListClient from './CatalogListClient';
import LogoutButton from '../LogoutButton';

const inputClass = "w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-brand focus:ring-2 focus:ring-brand-ring";
const labelClass = "block text-xs font-bold text-slate-500 uppercase mb-1";

export const metadata: Metadata = {
  title: 'Árlista',
};

export default async function CatalogPage() {
  await requireAdmin();

  const services = await prisma.serviceCatalog.findMany({
    where: { isArchived: false },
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
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/admin/dashboard" className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-colors">
              <ListChecks size={20} aria-hidden="true" />
              Vissza a Diszpécser Pultra
            </Link>
            <LogoutButton />
          </div>
        </header>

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
                    {Object.entries(CATEGORY_NAMES).map(([key, value]) => (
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
            <CatalogListClient services={services} />
          </div>

        </div>
      </div>
    </div>
  );
}
