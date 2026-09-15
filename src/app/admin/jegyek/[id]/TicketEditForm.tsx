"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import type { TicketWithItems } from '@/lib/types';
import { formatPrice } from '@/lib/constants';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/Card';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { dashboardHref } from '../../dashboard/tabs';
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

// Panelcím: a kis címek a törzsszöveg betűjével, a keskeny címsorbetű a nagy címeknek jár
const PANEL_HEADING = 'font-sans text-lg font-semibold';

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
  const backHref = dashboardHref(ticket.status);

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
        router.push(backHref);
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
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-6">
        {error && (
          <div ref={errorRef} role="alert" tabIndex={-1} className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 focus:outline-none">
            <p className="flex items-start gap-2 font-semibold">
              <AlertCircle size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              {error.message}
            </p>
            {errorEntries.length > 0 && (
              <ul className="ml-7 mt-2 list-disc space-y-1">
                {errorEntries.map(([name, messages]) => (
                  <li key={name}>{FIELD_LABELS[name] ?? name}: {messages?.[0]}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <Card className="p-5 sm:p-6">
          <section aria-labelledby="ugyfel-cim">
            <h2 id="ugyfel-cim" className={PANEL_HEADING}>Ügyfél adatai</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field idPrefix="jegy-" name="guestName" label="Név" required errors={fieldErrors.guestName}>
                {(a11y) => <Input {...a11y} type="text" value={form.guestName} onChange={handleChange} autoComplete="off" maxLength={100} />}
              </Field>
              <Field idPrefix="jegy-" name="guestPhone" label="Telefonszám" required errors={fieldErrors.guestPhone}>
                {(a11y) => <Input {...a11y} type="tel" value={form.guestPhone} onChange={handleChange} autoComplete="off" maxLength={30} />}
              </Field>
              <Field idPrefix="jegy-" name="guestEmail" label="E-mail" optionalLabel="nem kötelező" errors={fieldErrors.guestEmail}>
                {(a11y) => <Input {...a11y} type="email" value={form.guestEmail} onChange={handleChange} autoComplete="off" maxLength={254} />}
              </Field>
              <Field idPrefix="jegy-" name="category" label="Szakág" optionalLabel="nem kötelező" errors={fieldErrors.category}>
                {(a11y) => (
                  <Select {...a11y} value={form.category} onChange={handleChange}>
                    <option value="">Nincs megadva</option>
                    {Object.entries(categoryNames).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field idPrefix="jegy-" name="address" label="Cím" required errors={fieldErrors.address} className="md:col-span-2">
                {(a11y) => <Input {...a11y} type="text" value={form.address} onChange={handleChange} autoComplete="off" maxLength={200} />}
              </Field>
            </div>
          </section>
        </Card>

        <Card className="p-5 sm:p-6">
          <section aria-labelledby="leiras-cim">
            <h2 id="leiras-cim" className={PANEL_HEADING}>Az ügyfél leírása</h2>
            <p className="mt-1 text-sm text-slate-600">Az ügyfél saját szavai, nem szerkeszthető. Az egyeztetés részleteit a belső megjegyzésbe írd.</p>
            <p className="mt-3 whitespace-pre-line rounded-lg border border-slate-200 bg-slate-50 p-4 text-slate-800">
              {ticket.description || 'Az ügyfél nem adott meg leírást.'}
            </p>
          </section>
        </Card>

        <Card className="p-5 sm:p-6">
          <section aria-labelledby="tetelek-cim">
            <h2 id="tetelek-cim" className={PANEL_HEADING}>Tételek</h2>
            <p className="mt-1 text-sm text-slate-600">Az egységár felülírható, alatta iránymutatásként a mostani katalógusár látszik.</p>

            {fieldErrors.items?.[0] && <p className="mt-3 text-sm font-medium text-red-700">{fieldErrors.items[0]}</p>}

            {items.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-slate-600">
                Ezen a jegyen még nincs tétel. Adj hozzá az árlistából.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-200">
                {items.map((row) => {
                  const prefix = `tetel-${row.catalogId}-`;
                  const priceChanged = Number(row.unitPrice) !== row.catalogPrice;

                  return (
                    <li key={row.catalogId} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-ink">{row.name}</p>
                          <p className="text-sm text-slate-600">Egység: {row.unit}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(row.catalogId)}
                          aria-label={`${row.name} eltávolítása`}
                          className={buttonClasses({ variant: 'danger-soft', size: 'icon-sm' })}
                        >
                          <Trash2 size={18} aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3 grid grid-cols-2 items-start gap-3 sm:grid-cols-3">
                        <Field idPrefix={prefix} name="quantity" label={<>Mennyiség<span className="sr-only">: {row.name}</span></>}>
                          {(a11y) => (
                            <Input
                              {...a11y}
                              type="number"
                              inputMode="numeric"
                              min={1}
                              max={1000}
                              step={1}
                              value={row.quantity}
                              onChange={(e) => updateItem(row.catalogId, { quantity: e.target.value })}
                            />
                          )}
                        </Field>
                        <Field
                          idPrefix={prefix}
                          name="unitPrice"
                          label={<>Egységár (Ft)<span className="sr-only">: {row.name}</span></>}
                          hint={
                            <>
                              Katalógusár: {formatPrice(row.catalogPrice)} / {row.unit}
                              {priceChanged && (
                                <button
                                  type="button"
                                  onClick={() => updateItem(row.catalogId, { unitPrice: String(row.catalogPrice) })}
                                  className="mt-1 flex items-center gap-1 font-semibold text-brand hover:underline"
                                >
                                  <RotateCcw size={14} aria-hidden="true" />
                                  Katalógusár visszaállítása
                                </button>
                              )}
                            </>
                          }
                        >
                          {(a11y) => (
                            <Input
                              {...a11y}
                              type="number"
                              inputMode="numeric"
                              min={0}
                              max={10_000_000}
                              step={1}
                              value={row.unitPrice}
                              onChange={(e) => updateItem(row.catalogId, { unitPrice: e.target.value })}
                            />
                          )}
                        </Field>
                        <div className="col-span-2 sm:col-span-1 sm:text-right">
                          <p className="mb-1.5 text-sm font-semibold text-ink">Részösszeg</p>
                          <p className="py-2.5 font-semibold tabular-nums text-ink">{formatPrice(lineTotal(row))}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-6 border-t border-slate-200 pt-6">
              <Field idPrefix="jegy-" name="uj-tetel" label="Tétel hozzáadása az árlistából">
                {(a11y) => (
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Select {...a11y} containerClassName="flex-1" value={selectedServiceId} onChange={(e) => setSelectedServiceId(e.target.value)}>
                      <option value="">Válassz szolgáltatást…</option>
                      {(Object.keys(categoryNames) as ServiceCategory[])
                        .filter((category) => servicesByCategory[category])
                        .map((category) => (
                          <optgroup key={category} label={categoryNames[category]}>
                            {servicesByCategory[category]?.map((service) => (
                              <option key={service.id} value={service.id}>
                                {service.name} – {formatPrice(service.price)} / {service.unit}
                                {service.isActive ? '' : ' (ügyfelek elől rejtett)'}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                    </Select>
                    <button type="button" onClick={addItem} disabled={!selectedServiceId} className={buttonClasses({ variant: 'secondary' })}>
                      <Plus size={18} aria-hidden="true" />
                      Hozzáadás
                    </button>
                  </div>
                )}
              </Field>
            </div>
          </section>
        </Card>

        <Card className="p-5 sm:p-6">
          <Field
            idPrefix="jegy-"
            name="adminNote"
            label="Belső megjegyzés"
            hint="Csak az adminok látják, pl. az egyeztetés időpontja vagy a helyszíni körülmények."
            errors={fieldErrors.adminNote}
          >
            {(a11y) => <Textarea {...a11y} rows={5} maxLength={2000} value={form.adminNote} onChange={handleChange} />}
          </Field>
        </Card>
      </div>

      <aside aria-labelledby="osszesites-cim" className="lg:sticky lg:top-6">
        <Card className="p-5 sm:p-6">
          <h2 id="osszesites-cim" className={PANEL_HEADING}>Összesítés</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-600">Eredeti becslés (ügyfél)</dt>
              <dd className="whitespace-nowrap font-semibold tabular-nums text-ink">{formatPrice(originalTotal)}</dd>
            </div>
            {difference !== 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-600">Eltérés</dt>
                <dd className="whitespace-nowrap font-semibold tabular-nums text-ink">
                  {difference > 0 ? '+' : '−'}{formatPrice(Math.abs(difference))}
                </dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-4 border-t border-slate-200 pt-3">
              <dt className="font-semibold text-ink">Egyeztetett végösszeg</dt>
              <dd className="whitespace-nowrap font-heading text-3xl font-bold tabular-nums text-ink">{formatPrice(currentTotal)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              aria-busy={isSaving || undefined}
              className={buttonClasses({ className: 'w-full' })}
            >
              <Save size={18} aria-hidden="true" />
              {isSaving ? 'Mentés...' : 'Módosítások mentése'}
            </button>
            <Link href={backHref} className={buttonClasses({ variant: 'secondary', className: 'w-full' })}>
              Mégse
            </Link>
          </div>
        </Card>
      </aside>
    </div>
  );
}
