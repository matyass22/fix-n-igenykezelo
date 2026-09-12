"use client";

import { useState } from 'react';
import { Power, PowerOff, Trash2, ListChecks, Pencil, Save, X } from 'lucide-react';
import { deleteService, toggleService, updateService } from './actions';
import { ServiceCatalog } from '@prisma/client';

export default function CatalogListClient({ 
  services = [],
  categoryNames 
}: { 
  services?: ServiceCatalog[],
  categoryNames: Record<string, string>
}) {
  const [filter, setFilter] = useState<string>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);

  const safeServices = services || [];
  const activeCategories = Array.from(new Set(safeServices.map(s => s.category)));

  const filteredServices = filter === 'ALL' 
    ? safeServices 
    : safeServices.filter(s => s.category === filter);

  const groupedServices = filteredServices.reduce((acc, service) => {
    if (!acc[service.category]) acc[service.category] = [];
    acc[service.category].push(service);
    return acc;
  }, {} as Record<string, typeof safeServices>);

  if (safeServices.length === 0) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-300 text-center flex flex-col items-center">
        <ListChecks size={48} className="text-slate-300 mb-4" />
        <h3 className="text-xl font-bold text-slate-700">Az árlista jelenleg üres</h3>
        <p className="text-slate-500 mt-2">Kezdd el feltölteni a bal oldali űrlap segítségével!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* SZŰRŐ GOMBOK */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('ALL')}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
            filter === 'ALL' ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
          }`}
        >
          Összes mutatása
        </button>
        
        {activeCategories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
              filter === cat ? 'bg-blue-600 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm'
            }`}
          >
            {categoryNames[cat]}
          </button>
        ))}
      </div>

      {/* LISTA */}
      {Object.entries(groupedServices).map(([category, items]) => (
        <div key={category} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-800 px-6 py-4">
            <h3 className="text-white font-bold text-lg">
              {categoryNames[category]}
            </h3>
          </div>
          
          <div className="divide-y divide-slate-100">
            {items.map(item => {
              
              // SZERKESZTŐ NÉZET
              if (editingId === item.id) {
                return (
                  <div key={item.id} className="p-4 sm:px-6 bg-blue-50/50">
                    <form action={updateService} onSubmit={() => setEditingId(null)} className="flex flex-col gap-4">
                      <input type="hidden" name="id" value={item.id} />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Kategória</label>
                          <select name="category" defaultValue={item.category} required className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                            {Object.entries(categoryNames).map(([key, value]) => (
                              <option key={key} value={key}>{value}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Név</label>
                          <input type="text" name="name" defaultValue={item.name} required className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Megjegyzés (Opcionális)</label>
                        <textarea name="description" defaultValue={item.description || ''} rows={1} className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none"></textarea>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Bruttó ár (Ft)</label>
                          <input type="number" name="price" defaultValue={item.price} required min="0" className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Egység</label>
                          <select name="unit" defaultValue={item.unit || 'db'} required className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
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
                      
                      <div className="flex items-center gap-2 mt-2">
                        <button type="submit" className="flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-colors">
                          <Save size={16} /> Mentés
                        </button>
                        <button type="button" onClick={() => setEditingId(null)} className="flex items-center gap-1 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-sm font-bold transition-colors">
                          <X size={16} /> Mégse
                        </button>
                      </div>
                    </form>
                  </div>
                );
              }

              // NORMÁL NÉZET
              return (
                <div key={item.id} className={`p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-slate-50 ${!item.isActive ? 'opacity-50' : ''}`}>
                  <div className="flex-1">
                    <h4 className={`font-bold text-slate-900 ${!item.isActive ? 'line-through' : ''}`}>
                      {item.name}
                    </h4>
                    {item.description && (
                      <p className="text-sm text-slate-500 mt-0.5">{item.description}</p>
                    )}
                    <p className="text-blue-600 font-extrabold mt-1">
                      {new Intl.NumberFormat('hu-HU', { style: 'currency', currency: 'HUF', maximumFractionDigits: 0 }).format(item.price)}
                      <span className="text-sm font-medium text-slate-500 ml-1">/ {item.unit || 'db'}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button onClick={() => setEditingId(item.id)} title="Szerkesztés" className="p-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition-colors">
                      <Pencil size={18} />
                    </button>
                    <form action={toggleService}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="isActive" value={item.isActive.toString()} />
                      <button type="submit" className={`p-2 rounded-lg transition-colors ${item.isActive ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}>
                        {item.isActive ? <PowerOff size={18} /> : <Power size={18} />}
                      </button>
                    </form>
                    <form action={deleteService}>
                      <input type="hidden" name="id" value={item.id} />
                      <button type="submit" className="p-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}