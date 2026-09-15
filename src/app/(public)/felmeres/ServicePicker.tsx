"use client";

import { useState } from 'react';
import { Check, ChevronDown, Minus, Plus, X } from 'lucide-react';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import { TOGGLE_UNITS, formatPrice } from '@/lib/constants';
import { buttonClasses } from '@/components/ui/button';
import { CATEGORY_ICONS } from '@/components/site/categoryIcons';
import type { Cart } from './useCart';

type QuantityChange = (id: string, quantity: number) => void;

// Szakágonként lenyitható munkalista. A szakágak az admin által megadott sorrendben jönnek
export function ServicePicker({
  services,
  categoryNames,
  cart,
  onQuantityChange,
}: {
  services: ServiceCatalog[];
  categoryNames: Record<ServiceCategory, string>;
  cart: Cart;
  onQuantityChange: QuantityChange;
}) {
  const groups = (Object.keys(categoryNames) as ServiceCategory[])
    .map((category) => ({ category, items: services.filter((service) => service.category === category) }))
    .filter((group) => group.items.length > 0);

  if (groups.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-slate-700">
        Az árlista jelenleg nem elérhető. Kérjük, küldjön hibabejelentést, vagy hívjon minket.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
      {groups.map(({ category, items }) => {
        const Icon = CATEGORY_ICONS[category];
        const selectedCount = items.filter((item) => cart[item.id]).length;

        return (
          <li key={category}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-4 transition-colors hover:bg-slate-50 sm:px-5 [&::-webkit-details-marker]:hidden">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <Icon size={20} aria-hidden="true" />
                </span>
                {/* Mobilon a kiválasztott darabszám a név alá kerül, hogy ne nyomja össze a nevet */}
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-3">
                  <span className="text-lg font-semibold leading-snug text-ink">{categoryNames[category]}</span>
                  {selectedCount > 0 && (
                    <span className="shrink-0 rounded-full bg-brand px-2.5 py-0.5 text-sm font-semibold text-white">
                      {selectedCount} kiválasztva
                    </span>
                  )}
                </span>
                <ChevronDown size={20} className="shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>

              <ul className="border-t border-slate-200 px-4 sm:px-5">
                {items.map((item) => (
                  <ServiceRow key={item.id} item={item} quantity={cart[item.id] ?? 0} onQuantityChange={onQuantityChange} />
                ))}
              </ul>
            </details>
          </li>
        );
      })}
    </ul>
  );
}

function ServiceRow({ item, quantity, onQuantityChange }: { item: ServiceCatalog; quantity: number; onQuantityChange: QuantityChange }) {
  // Óradíjnál, alkalomnál nincs értelme a darabszámnak: csak ki/be kapcsolható
  const isToggle = TOGGLE_UNITS.includes(item.unit);
  const selected = quantity > 0;

  return (
    <li className={`-mx-4 flex flex-col gap-3 border-b border-slate-100 px-4 py-4 last:border-b-0 sm:-mx-5 sm:flex-row sm:items-center sm:gap-6 sm:px-5 ${selected ? 'bg-brand-soft' : ''}`}>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{item.name}</p>
        {item.description && <p className="mt-0.5 text-sm text-slate-600">{item.description}</p>}
        <p className="mt-1 font-semibold tabular-nums text-ink">
          {formatPrice(item.price)} <span className="font-normal text-slate-600">/ {item.unit}</span>
        </p>
      </div>

      <div className="shrink-0">
        {isToggle ? (
          <button
            type="button"
            onClick={() => onQuantityChange(item.id, selected ? 0 : 1)}
            aria-pressed={selected}
            className={buttonClasses({ variant: selected ? 'primary' : 'secondary', size: 'sm' })}
          >
            {selected ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            {selected ? 'Kiválasztva' : 'Hozzáadás'}
            <span className="sr-only">: {item.name}</span>
          </button>
        ) : selected ? (
          <QuantityStepper item={item} quantity={quantity} onQuantityChange={onQuantityChange} />
        ) : (
          <button type="button" onClick={() => onQuantityChange(item.id, 1)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            <Plus size={16} aria-hidden="true" />
            Hozzáadás
            <span className="sr-only">: {item.name}</span>
          </button>
        )}
      </div>
    </li>
  );
}

function QuantityStepper({ item, quantity, onQuantityChange }: { item: ServiceCatalog; quantity: number; onQuantityChange: QuantityChange }) {
  // Gépelés közben a mező átmenetileg üres is lehet; elhagyáskor visszaáll a kosárban lévő mennyiségre
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-2">
      <div role="group" aria-label={`${item.name} mennyisége`} className="inline-flex items-center overflow-hidden rounded-lg border border-slate-300 bg-white">
        <button
          type="button"
          onClick={() => onQuantityChange(item.id, quantity - 1)}
          aria-label={quantity === 1 ? `${item.name} eltávolítása` : `${item.name}: eggyel kevesebb`}
          className={buttonClasses({ variant: 'ghost', size: 'icon-sm' })}
        >
          {quantity === 1 ? <X size={16} aria-hidden="true" /> : <Minus size={16} aria-hidden="true" />}
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={1000}
          value={draft ?? String(quantity)}
          onChange={(event) => {
            setDraft(event.target.value);
            const value = parseInt(event.target.value, 10);
            if (!Number.isNaN(value) && value > 0) onQuantityChange(item.id, value);
          }}
          onBlur={() => setDraft(null)}
          aria-label={`${item.name} mennyisége (${item.unit})`}
          className="h-9 w-14 border-x border-slate-300 bg-white text-center font-semibold tabular-nums text-ink outline-none focus:ring-2 focus:ring-inset focus:ring-brand-ring [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          onClick={() => onQuantityChange(item.id, quantity + 1)}
          aria-label={`${item.name}: eggyel több`}
          className={buttonClasses({ variant: 'ghost', size: 'icon-sm' })}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
      <span className="text-sm text-slate-600">{item.unit}</span>
    </div>
  );
}
