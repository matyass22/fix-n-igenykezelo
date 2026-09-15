"use client";

import { useState } from 'react';
import { Power, PowerOff, Trash2, ListChecks, Pencil, Save, X } from 'lucide-react';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import { deleteService, toggleService, updateService } from './actions';
import { UNITS, formatPrice } from '@/lib/constants';

const editInputClass = "w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:border-brand focus:ring-2 focus:ring-brand-ring";
const editLabelClass = "block text-xs font-bold text-slate-500 uppercase mb-1";

export default function CatalogListClient({
  services,
  categoryNames,
}: {
  services: ServiceCatalog[];
  // Szakág → név, az admin által megadott sorrendben
  categoryNames: Record<ServiceCategory, string>;
}) {
  const [filter, setFilter] = useState<ServiceCategory | 'ALL'>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);

  // A szűrőgombok a szakágak megadott sorrendjében, csak azokra, amelyekben van tétel
  const usedCategories = new Set(services.map(s => s.category));
  const activeCategories = (Object.keys(categoryNames) as ServiceCategory[]).filter((category) => usedCategories.has(category));

  const filteredServices = filter === 'ALL'
    ? services
    : services.filter(s => s.category === filter);

  // A csoportok is a szakágak megadott sorrendjében
  const groupedServices = (Object.keys(categoryNames) as ServiceCategory[])
    .map((category) => [category, filteredServices.filter((service) => service.category === category)] as const)
    .filter(([, items]) => items.length > 0);

  // A szerkesztő csak a sikeres mentés után zárul be
  const saveService = async (formData: FormData) => {
    await updateService(formData);
    setEditingId(null);
  };

  if (services.length === 0) {
    return (
      <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center flex flex-col items-center">
        <ListChecks size={48} className="text-slate-300 mb-4" aria-hidden="true" />
        <h3 className="text-xl font-bold text-slate-700">Az árlista jelenleg üres</h3>
        <p className="text-slate-500 mt-2">Kezdd el feltölteni a bal oldali űrlap segítségével!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">

      {/* SZŰRŐ GOMBOK */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Szűrés kategória szerint">
        <button
          type="button"
          onClick={() => setFilter('ALL')}
          aria-pressed={filter === 'ALL'}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
            filter === 'ALL' ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
          }`}
        >
          Összes mutatása
        </button>

        {activeCategories.map(cat => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            aria-pressed={filter === cat}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
              filter === cat ? 'bg-brand text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm'
            }`}
          >
            {categoryNames[cat]}
          </button>
        ))}
      </div>

      {/* LISTA */}
      {groupedServices.map(([category, items]) => (
        <div key={category} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-800 px-6 py-4">
            <h3 className="text-white font-bold text-lg">
              {categoryNames[category]}
            </h3>
          </div>

          <ul className="divide-y divide-slate-100">
            {items.map(item => {
              const fid = (field: string) => `szerk-${item.id}-${field}`;

              // SZERKESZTŐ NÉZET
              if (editingId === item.id) {
                return (
                  <li key={item.id} className="p-4 sm:px-6 bg-brand-soft">
                    <form action={saveService} className="flex flex-col gap-4" aria-label={`${item.name} szerkesztése`}>
                      <input type="hidden" name="id" value={item.id} />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor={fid('category')} className={editLabelClass}>Kategória</label>
                          <select id={fid('category')} name="category" defaultValue={item.category} required className={editInputClass}>
                            {Object.entries(categoryNames).map(([key, value]) => (
                              <option key={key} value={key}>{value}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor={fid('name')} className={editLabelClass}>Név</label>
                          <input id={fid('name')} type="text" name="name" defaultValue={item.name} required minLength={2} maxLength={150} className={editInputClass} />
                        </div>
                      </div>

                      <div>
                        <label htmlFor={fid('description')} className={editLabelClass}>Megjegyzés (Opcionális)</label>
                        <textarea id={fid('description')} name="description" defaultValue={item.description || ''} rows={1} maxLength={1000} className={`${editInputClass} resize-none`}></textarea>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor={fid('price')} className={editLabelClass}>Bruttó ár (Ft)</label>
                          <input id={fid('price')} type="number" name="price" defaultValue={item.price} required min="0" max="10000000" step="1" className={editInputClass} />
                        </div>
                        <div>
                          <label htmlFor={fid('unit')} className={editLabelClass}>Egység</label>
                          <select id={fid('unit')} name="unit" defaultValue={item.unit} required className={editInputClass}>
                            {UNITS.map((unit) => (
                              <option key={unit.value} value={unit.value}>{unit.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mt-2">
                        <button type="submit" className="flex items-center gap-1 px-4 py-2 bg-brand hover:bg-brand-hover text-white rounded-lg text-sm font-bold transition-colors">
                          <Save size={16} aria-hidden="true" /> Mentés
                        </button>
                        <button type="button" onClick={() => setEditingId(null)} className="flex items-center gap-1 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-sm font-bold transition-colors">
                          <X size={16} aria-hidden="true" /> Mégse
                        </button>
                      </div>
                    </form>
                  </li>
                );
              }

              // NORMÁL NÉZET
              return (
                <li key={item.id} className={`p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-slate-50 ${!item.isActive ? 'opacity-50' : ''}`}>
                  <div className="flex-1">
                    <h4 className={`font-bold text-slate-900 ${!item.isActive ? 'line-through' : ''}`}>
                      {item.name}
                      {!item.isActive && <span className="sr-only"> (kikapcsolva)</span>}
                    </h4>
                    {item.description && (
                      <p className="text-sm text-slate-500 mt-0.5">{item.description}</p>
                    )}
                    <p className="text-brand font-extrabold mt-1">
                      {formatPrice(item.price)}
                      <span className="text-sm font-medium text-slate-500 ml-1">/ {item.unit}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(item.id)}
                      title="Szerkesztés"
                      aria-label={`${item.name} szerkesztése`}
                      className="p-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      <Pencil size={18} aria-hidden="true" />
                    </button>
                    <form action={toggleService}>
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        title={item.isActive ? 'Kikapcsolás' : 'Bekapcsolás'}
                        aria-label={`${item.name} ${item.isActive ? 'kikapcsolása' : 'bekapcsolása'}`}
                        className={`p-2.5 rounded-lg transition-colors ${item.isActive ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
                      >
                        {item.isActive ? <PowerOff size={18} aria-hidden="true" /> : <Power size={18} aria-hidden="true" />}
                      </button>
                    </form>
                    <form action={deleteService}>
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        title="Törlés"
                        aria-label={`${item.name} törlése`}
                        onClick={(e) => {
                          // Megerősítés nélkül nem töröljük (ha már szerepelt megrendelésben, a szerver csak archiválja)
                          if (!window.confirm(`Biztosan törlöd az árlistából: ${item.name}?`)) {
                            e.preventDefault();
                          }
                        }}
                        className="p-2.5 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
