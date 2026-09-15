"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import type { TicketWithItems } from '@/lib/types';
import { formatPrice } from '@/lib/constants';
import { updateTicket, type TicketUpdateResult } from './actions';

type ItemRow = {
  catalogId: string;
  name: string;
  unit: string;
  catalogPrice: number;
  // Szövegként tároljuk, hogy a mező átmenetileg üres is lehessen gépelés közben
  unitPrice: string;
  quantity: string;
};

type UpdateError = Extract<TicketUpdateResult, { ok: false }>;

const inputClass = "w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand-ring aria-invalid:border-red-500";
const labelClass = "block text-xs font-bold text-slate-500 uppercase mb-1";
const sectionClass = "bg-white p-6 rounded-2xl shadow-sm border border-slate-200";

const FIELD_LABELS: Record<string, string> = {
  guestName: 'Név',
  guestPhone: 'Telefonszám',
  guestEmail: 'E-mail',
  address: 'Cím',
  category: 'Szakág',
  adminNote: 'Belső megjegyzés',
  items: 'Tételek',
};

// Üres mezőből érvénytelen szám lesz, így a szerver érthető hibaüzenetet ad rá
const toNumber = (value: string) => (value.trim() === '' ? -1 : Number(value));

const lineTotal = (row: ItemRow) => (Number(row.unitPrice) || 0) * (Number(row.quantity) || 0);

export default function TicketEditForm({
  ticket,
  services,
  categoryNames,
}: {
  ticket: TicketWithItems;
  services: ServiceCatalog[];
  // Szakág → név, az admin által megadott sorrendben
  categoryNames: Record<ServiceCategory, string>;
}) {
  const router = useRouter();
  const errorRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    guestName: ticket.guestName,
    guestPhone: ticket.guestPhone,
    guestEmail: ticket.guestEmail ?? '',
    address: ticket.address,
    category: ticket.category ?? '',
    adminNote: ticket.adminNote ?? '',
  });

  const [items, setItems] = useState<ItemRow[]>(() =>
    ticket.items.map((item) => ({
      catalogId: item.serviceItemId,
      name: item.serviceCatalog.name,
      unit: item.serviceCatalog.unit,
      catalogPrice: item.serviceCatalog.price,
      unitPrice: String(item.priceAtBooking),
      quantity: String(item.quantity),
    })),
  );

  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<UpdateError | null>(null);

  // Sikertelen mentés után a hibaösszesítőre kerül a fókusz
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  const fieldErrors = error?.fieldErrors ?? {};
  const errorEntries = Object.entries(fieldErrors).filter(([, messages]) => messages?.length);

  // Az ügyfél által beküldött végösszeg: az első mentéskor rögzül, addig a jegy mostani tételeiből számoljuk
  const originalTotal = ticket.originalTotal
    ?? ticket.items.reduce((sum, item) => sum + item.priceAtBooking * item.quantity, 0);
  const currentTotal = items.reduce((sum, row) => sum + lineTotal(row), 0);
  const difference = currentTotal - originalTotal;

  const servicesByCategory = services.reduce((acc, service) => {
    (acc[service.category] ??= []).push(service);
    return acc;
  }, {} as Partial<Record<ServiceCategory, ServiceCatalog[]>>);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const fieldProps = (name: keyof typeof form) => ({
    id: `jegy-${name}`,
    name,
    value: form[name],
    onChange: handleChange,
    'aria-invalid': fieldErrors[name] ? true : undefined,
    'aria-describedby': fieldErrors[name] ? `jegy-${name}-hiba` : undefined,
  });

  const fieldError = (name: keyof typeof form) => {
    const message = fieldErrors[name]?.[0];
    return message ? <p id={`jegy-${name}-hiba`} className="mt-1 text-sm font-medium text-red-600">{message}</p> : null;
  };

  const updateItem = (catalogId: string, patch: Partial<ItemRow>) => {
    setItems((prev) => prev.map((row) => (row.catalogId === catalogId ? { ...row, ...patch } : row)));
  };

  const removeItem = (catalogId: string) => {
    setItems((prev) => prev.filter((row) => row.catalogId !== catalogId));
  };

  // Ha a tétel már szerepel a jegyen, csak a mennyiségét növeljük
  const addItem = () => {
    const service = services.find((s) => s.id === selectedServiceId);
    if (!service) return;

    setItems((prev) => {
      if (prev.some((row) => row.catalogId === service.id)) {
        return prev.map((row) =>
          row.catalogId === service.id ? { ...row, quantity: String((Number(row.quantity) || 0) + 1) } : row,
        );
      }
      return [
        ...prev,
        {
          catalogId: service.id,
          name: service.name,
          unit: service.unit,
          catalogPrice: service.price,
          unitPrice: String(service.price),
          quantity: '1',
        },
      ];
    });
    setSelectedServiceId('');
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
      const result = await updateTicket({
        id: ticket.id,
        ...form,
        category: form.category ? (form.category as ServiceCategory) : null,
        items: items.map((row) => ({
          catalogId: row.catalogId,
          quantity: toNumber(row.quantity),
          unitPrice: toNumber(row.unitPrice),
        })),
      });

      if (result.ok) {
        router.push('/admin/dashboard');
        return;
      }
      setError(result);
    } catch (err) {
      console.error('Hiba történt a mentéskor:', err);
      setError({ ok: false, message: 'Hiba történt a mentés során. Kérlek, próbáld újra!' });
    }

    setIsSaving(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2 flex flex-col gap-6">

        {error && (
          <div ref={errorRef} role="alert" tabIndex={-1} className="p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-700">
            <div className="flex items-start gap-3 font-medium">
              <AlertCircle size={20} className="flex-shrink-0" aria-hidden="true" />
              <span>{error.message}</span>
            </div>
            {errorEntries.length > 0 && (
              <ul className="mt-2 ml-8 list-disc space-y-1">
                {errorEntries.map(([name, messages]) => (
                  <li key={name}>{FIELD_LABELS[name] ?? name}: {messages?.[0]}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ÜGYFÉL ADATAI */}
        <section aria-labelledby="ugyfel-cim" className={sectionClass}>
          <h2 id="ugyfel-cim" className="text-lg font-bold text-slate-900 mb-4">Ügyfél adatai</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="jegy-guestName" className={labelClass}>Név</label>
              <input type="text" {...fieldProps('guestName')} autoComplete="off" required maxLength={100} className={inputClass} />
              {fieldError('guestName')}
            </div>
            <div>
              <label htmlFor="jegy-guestPhone" className={labelClass}>Telefonszám</label>
              <input type="tel" {...fieldProps('guestPhone')} autoComplete="off" required maxLength={30} className={inputClass} />
              {fieldError('guestPhone')}
            </div>
            <div>
              <label htmlFor="jegy-guestEmail" className={labelClass}>E-mail (opcionális)</label>
              <input type="email" {...fieldProps('guestEmail')} autoComplete="off" maxLength={254} className={inputClass} />
              {fieldError('guestEmail')}
            </div>
            <div>
              <label htmlFor="jegy-category" className={labelClass}>Szakág</label>
              <select {...fieldProps('category')} className={inputClass}>
                <option value="">Nincs megadva</option>
                {Object.entries(categoryNames).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              {fieldError('category')}
            </div>
            <div className="md:col-span-2">
              <label htmlFor="jegy-address" className={labelClass}>Cím</label>
              <input type="text" {...fieldProps('address')} autoComplete="off" required maxLength={200} className={inputClass} />
              {fieldError('address')}
            </div>
          </div>
        </section>

        {/* ÜGYFÉL LEÍRÁSA (csak olvasható) */}
        <section aria-labelledby="leiras-cim" className={sectionClass}>
          <h2 id="leiras-cim" className="text-lg font-bold text-slate-900">Az ügyfél leírása</h2>
          <p className="text-sm text-slate-500 mt-1 mb-3">Az ügyfél saját szavai, nem szerkeszthető. Az egyeztetés részleteit a belső megjegyzésbe írd.</p>
          <p className="whitespace-pre-line text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
            {ticket.description || 'Az ügyfél nem adott meg leírást.'}
          </p>
        </section>

        {/* TÉTELEK */}
        <section aria-labelledby="tetelek-cim" className={sectionClass}>
          <h2 id="tetelek-cim" className="text-lg font-bold text-slate-900">Tételek</h2>
          <p className="text-sm text-slate-500 mt-1 mb-4">Az egységár felülírható, alatta iránymutatásként a mostani katalógusár látszik.</p>

          {fieldErrors.items?.[0] && (
            <p className="mb-4 text-sm font-medium text-red-600">{fieldErrors.items[0]}</p>
          )}

          {items.length === 0 ? (
            <p className="p-4 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              Ezen a jegyen még nincs tétel. Adj hozzá az árlistából.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {items.map((row) => {
                const rowId = (field: string) => `tetel-${row.catalogId}-${field}`;
                const priceChanged = Number(row.unitPrice) !== row.catalogPrice;

                return (
                  <li key={row.catalogId} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-900">{row.name}</p>
                        <p className="text-sm text-slate-500">Egység: {row.unit}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(row.catalogId)}
                        title="Eltávolítás"
                        aria-label={`${row.name} eltávolítása`}
                        className="p-2.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3 items-start">
                      <div>
                        <label htmlFor={rowId('mennyiseg')} className={labelClass}>Mennyiség</label>
                        <input
                          id={rowId('mennyiseg')}
                          type="number"
                          inputMode="numeric"
                          min="1"
                          max="1000"
                          step="1"
                          value={row.quantity}
                          onChange={(e) => updateItem(row.catalogId, { quantity: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor={rowId('egysegar')} className={labelClass}>Egységár (Ft)</label>
                        <input
                          id={rowId('egysegar')}
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="10000000"
                          step="1"
                          value={row.unitPrice}
                          onChange={(e) => updateItem(row.catalogId, { unitPrice: e.target.value })}
                          aria-describedby={rowId('katalogusar')}
                          className={inputClass}
                        />
                        <p id={rowId('katalogusar')} className="mt-1 text-xs text-slate-500">
                          Katalógusár: {formatPrice(row.catalogPrice)} / {row.unit}
                        </p>
                        {priceChanged && (
                          <button
                            type="button"
                            onClick={() => updateItem(row.catalogId, { unitPrice: String(row.catalogPrice) })}
                            className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-brand hover:text-brand-hover"
                          >
                            <RotateCcw size={12} aria-hidden="true" />
                            Katalógusár visszaállítása
                          </button>
                        )}
                      </div>
                      <div className="col-span-2 sm:col-span-1 sm:text-right">
                        <p className={labelClass}>Részösszeg</p>
                        <p className="py-3 font-extrabold text-slate-900">{formatPrice(lineTotal(row))}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-6 pt-6 border-t border-slate-100">
            <label htmlFor="uj-tetel" className={labelClass}>Tétel hozzáadása az árlistából</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <select id="uj-tetel" value={selectedServiceId} onChange={(e) => setSelectedServiceId(e.target.value)} className={inputClass}>
                <option value="">Válassz szolgáltatást…</option>
                {(Object.keys(categoryNames) as ServiceCategory[])
                  .filter((category) => servicesByCategory[category])
                  .map((category) => [category, servicesByCategory[category]] as const)
                  .map(([category, list]) => (
                  <optgroup key={category} label={categoryNames[category]}>
                    {list?.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} – {formatPrice(service.price)} / {service.unit}
                        {service.isActive ? '' : ' (ügyfelek elől rejtett)'}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <button
                type="button"
                onClick={addItem}
                disabled={!selectedServiceId}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors whitespace-nowrap"
              >
                <Plus size={18} aria-hidden="true" />
                Hozzáadás
              </button>
            </div>
          </div>
        </section>

        {/* BELSŐ MEGJEGYZÉS */}
        <section aria-labelledby="megjegyzes-cim" className={sectionClass}>
          <h2 id="megjegyzes-cim" className="text-lg font-bold text-slate-900">
            <label htmlFor="jegy-adminNote">Belső megjegyzés</label>
          </h2>
          <p id="jegy-adminNote-leiras" className="text-sm text-slate-500 mt-1 mb-3">
            Csak az adminok látják, pl. az egyeztetés időpontja vagy a helyszíni körülmények.
          </p>
          <textarea
            {...fieldProps('adminNote')}
            aria-describedby={['jegy-adminNote-leiras', fieldErrors.adminNote ? 'jegy-adminNote-hiba' : null].filter(Boolean).join(' ')}
            rows={5}
            maxLength={2000}
            className={`${inputClass} resize-y`}
          />
          {fieldError('adminNote')}
        </section>
      </div>

      {/* ÖSSZESÍTÉS ÉS MENTÉS */}
      <aside aria-labelledby="osszesites-cim" className="lg:sticky lg:top-8 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 id="osszesites-cim" className="text-lg font-bold text-slate-900 mb-4">Összesítés</h2>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-600">Eredeti becslés (ügyfél)</dt>
            <dd className="font-bold text-slate-900 whitespace-nowrap">{formatPrice(originalTotal)}</dd>
          </div>
          {difference !== 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-slate-600">Eltérés</dt>
              <dd className="font-bold text-slate-700 whitespace-nowrap">{difference > 0 ? '+' : '−'}{formatPrice(Math.abs(difference))}</dd>
            </div>
          )}
          <div className="flex justify-between items-end gap-4 pt-3 border-t border-slate-100">
            <dt className="font-bold text-slate-900">Egyeztetett végösszeg</dt>
            <dd className="text-xl font-extrabold text-brand whitespace-nowrap">{formatPrice(currentTotal)}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="w-full inline-flex items-center justify-center gap-2 py-3 bg-brand hover:bg-brand-hover disabled:bg-slate-300 disabled:text-slate-600 text-white font-bold rounded-xl transition-colors"
          >
            <Save size={18} aria-hidden="true" />
            {isSaving ? 'Mentés...' : 'Módosítások mentése'}
          </button>
          <Link
            href="/admin/dashboard"
            className="w-full inline-flex items-center justify-center py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
          >
            Mégse
          </Link>
        </div>
      </aside>
    </div>
  );
}
