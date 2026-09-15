"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { ServiceCatalog, ServiceCategory } from '@prisma/client';
import EstimateWizard from './EstimateWizard';
import SimpleReportForm from './SimpleReportForm';
import { EMPTY_FORM, type RequestForm } from './requestForm';

const MODES = [
  {
    mode: 'WIZARD',
    href: '/felmeres',
    label: 'Árkalkulátor',
    title: 'Árkalkulátor',
    intro: 'Válassza ki a szükséges munkákat, és azonnal látja a becsült árat.',
  },
  {
    mode: 'SIMPLE',
    href: '/felmeres?mod=hiba',
    label: 'Hiba bejelentése',
    title: 'Hiba bejelentése',
    intro: 'Írja le, mi a probléma, és munkatársunk visszahívja a részletek egyeztetéséhez.',
  },
] as const;

export default function RequestFlow({
  services,
  categoryNames,
}: {
  services: ServiceCatalog[];
  // Szakág → név, az admin által megadott sorrendben
  categoryNames: Record<ServiceCategory, string>;
}) {
  const searchParams = useSearchParams();
  const current = searchParams.get('mod') === 'hiba' ? MODES[1] : MODES[0];

  // Az elérhetőségi adatok módváltás után is megmaradnak
  const [form, setForm] = useState<RequestForm>(EMPTY_FORM);
  const updateField = (name: keyof RequestForm, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <>
      <header className="mb-8">
        <h1 className="text-4xl font-bold md:text-5xl">{current.title}</h1>
        <p className="mt-2 max-w-2xl text-lg text-slate-700">{current.intro}</p>

        <nav aria-label="Igény típusa" className="mt-6">
          <ul className="inline-flex gap-1 rounded-lg bg-slate-200 p-1">
            {MODES.map((item) => {
              const active = item.mode === current.mode;
              return (
                <li key={item.mode}>
                  <Link
                    href={item.href}
                    scroll={false}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex h-10 items-center rounded-md px-4 font-semibold transition-colors ${
                      active ? 'bg-white text-ink shadow-card' : 'text-slate-700 hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      {current.mode === 'WIZARD' ? (
        <EstimateWizard services={services} categoryNames={categoryNames} form={form} onFieldChange={updateField} />
      ) : (
        <SimpleReportForm categoryNames={categoryNames} form={form} onFieldChange={updateField} />
      )}
    </>
  );
}
