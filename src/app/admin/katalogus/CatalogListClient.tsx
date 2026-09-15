"use client";

import { useEffect, useRef, useState } from 'react';
import { Check, Eye, EyeOff, ListChecks, LoaderCircle, Pencil, Trash2 } from 'lucide-react';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import { formatPrice } from '@/lib/constants';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/Card';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { deleteService, toggleService } from './actions';
import { ServiceEditForm } from './ServiceEditForm';

const pendingLabel = (
  <>
    <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" />
    Mentés...
  </>
);

const editButtonId = (id: string) => `szerkeszt-${id}`;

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
  const [savedId, setSavedId] = useState<string | null>(null);

  // A szerkesztő bezárása után a fókusz visszakerül a sor Szerkesztés gombjára
  const returnFocusId = useRef<string | null>(null);
  useEffect(() => {
    if (editingId !== null || !returnFocusId.current) return;
    document.getElementById(editButtonId(returnFocusId.current))?.focus();
    returnFocusId.current = null;
  }, [editingId]);

  const closeEditor = (id: string, saved: boolean) => {
    returnFocusId.current = id;
    setSavedId(saved ? id : null);
    setEditingId(null);
  };

  // A szűrők a szakágak megadott sorrendjében, csak azokra, amelyekben van tétel
  const usedCategories = new Set(services.map((service) => service.category));
  const categories = (Object.keys(categoryNames) as ServiceCategory[]).filter((category) => usedCategories.has(category));
  // Ha a szűrt szakágból elfogy a tétel (pl. átkerült másikba), az összes látszik
  const activeFilter = filter !== 'ALL' && !usedCategories.has(filter) ? 'ALL' : filter;

  const groups = categories
    .filter((category) => activeFilter === 'ALL' || category === activeFilter)
    .map((category) => ({ category, items: services.filter((service) => service.category === category) }));

  const savedService = services.find((service) => service.id === savedId);

  if (services.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
          <ListChecks size={24} aria-hidden="true" />
        </span>
        <p className="text-lg font-semibold text-ink">Az árlista üres</p>
        <p className="mt-1 max-w-md text-slate-600">Az első tételt az „Új tétel” űrlappal veheted fel. Az ügyfelek ezekből válogatnak az árkalkulátorban.</p>
      </div>
    );
  }

  const filterButton = (value: ServiceCategory | 'ALL', label: string, count: number) => {
    const pressed = activeFilter === value;
    return (
      <button
        key={value}
        type="button"
        onClick={() => setFilter(value)}
        aria-pressed={pressed}
        className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors ${
          pressed ? 'border-brand bg-brand-soft text-brand' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
        }`}
      >
        {label}
        <span className="tabular-nums text-slate-600">{count}</span>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Mobilon a szűrősor vízszintesen görgethető (különben 7 sorban tolná le a listát), szélesebb kijelzőn tördelődik.
          A függőleges belső tér a görgethető sávban hagy helyet a fókuszkeretnek. Negatív függőleges margó ne kerüljön ide:
          felülírná a space-y térközt, és a lista hozzáérne a szűrőkhöz */}
      <div className="-mx-4 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
        <div role="group" aria-label="Szűrés szakág szerint" className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
          {filterButton('ALL', 'Összes', services.length)}
          {categories.map((category) =>
            filterButton(category, categoryNames[category], services.filter((service) => service.category === category).length),
          )}
        </div>
      </div>

      <p role="status" className="sr-only">
        {savedService ? `Mentve: ${savedService.name}` : ''}
      </p>

      {groups.map(({ category, items }) => (
        <section key={category} aria-labelledby={`szakag-${category}`}>
          <Card className="overflow-hidden">
            <div className="flex items-baseline justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5">
              <h2 id={`szakag-${category}`} className="font-sans text-lg font-semibold">
                {categoryNames[category]}
              </h2>
              <span className="shrink-0 whitespace-nowrap text-sm tabular-nums text-slate-600">{items.length} tétel</span>
            </div>

            <ul className="divide-y divide-slate-100">
              {items.map((item) =>
                editingId === item.id ? (
                  <li key={item.id} className="bg-slate-50 px-4 py-5 sm:px-5">
                    <ServiceEditForm
                      service={item}
                      categoryNames={categoryNames}
                      onSaved={() => closeEditor(item.id, true)}
                      onCancel={() => closeEditor(item.id, false)}
                    />
                  </li>
                ) : (
                  <li key={item.id} className="flex flex-col gap-3 px-4 py-4 sm:px-5 md:flex-row md:items-center md:gap-6">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h3 className="font-semibold text-ink">{item.name}</h3>
                        {!item.isActive && (
                          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-sm font-semibold text-slate-700">Rejtve</span>
                        )}
                        {savedId === item.id && (
                          <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700">
                            <Check size={16} aria-hidden="true" />
                            Mentve
                          </span>
                        )}
                      </div>
                      {item.description && <p className="mt-0.5 text-sm text-slate-600">{item.description}</p>}
                      <p className="mt-1 font-semibold tabular-nums text-ink">
                        {formatPrice(item.price)} <span className="font-normal text-slate-600">/ {item.unit}</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        id={editButtonId(item.id)}
                        type="button"
                        onClick={() => {
                          setSavedId(null);
                          setEditingId(item.id);
                        }}
                        className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                      >
                        <Pencil size={16} aria-hidden="true" />
                        Szerkesztés
                        <span className="sr-only">: {item.name}</span>
                      </button>

                      {/* A rejtett tétel az árkalkulátorban nem látszik, a jegyszerkesztőben továbbra is választható */}
                      <form action={toggleService}>
                        <input type="hidden" name="id" value={item.id} />
                        <SubmitButton variant="ghost" size="sm" pendingLabel={pendingLabel}>
                          {item.isActive ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                          {item.isActive ? 'Elrejtés' : 'Megjelenítés'}
                          <span className="sr-only">: {item.name}</span>
                        </SubmitButton>
                      </form>

                      <form action={deleteService}>
                        <input type="hidden" name="id" value={item.id} />
                        <SubmitButton
                          variant="ghost"
                          size="sm"
                          pendingLabel={pendingLabel}
                          onClick={(event) => {
                            // Ha már szerepelt igényben, a szerver nem törli, csak archiválja
                            if (!window.confirm(`Biztosan törlöd az árlistából: ${item.name}?`)) {
                              event.preventDefault();
                            }
                          }}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                          Törlés
                          <span className="sr-only">: {item.name}</span>
                        </SubmitButton>
                      </form>
                    </div>
                  </li>
                ),
              )}
            </ul>
          </Card>
        </section>
      ))}
    </div>
  );
}
