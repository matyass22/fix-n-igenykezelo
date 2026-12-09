import type { ReactNode } from 'react';
import { SHOW_PLACEHOLDERS } from '@/lib/company';

// A jogi oldalak közös elemei. A hiányzó adat helyén fejlesztéskor helyőrző áll,
// élesben (Production) pedig kimarad a sor, mert kitalált adat nem kerülhet ki

export function LegalPage({ title, lead, children }: { title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 md:py-20">
      <h1 className="text-4xl font-bold md:text-5xl">{title}</h1>
      {lead && <p className="mt-4 text-lg leading-relaxed text-slate-700">{lead}</p>}
      <div className="mt-10 space-y-10">{children}</div>
    </div>
  );
}

// Az id-vel a szakaszra közvetlenül lehet linkelni (pl. /vasarlasi-feltetelek#elallasi-nyilatkozat)
export function LegalSection({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className={id ? 'scroll-mt-24' : undefined}>
      <h2 className="font-sans text-xl font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-slate-700">{children}</div>
    </section>
  );
}

// Címke és érték sor (pl. Adószám: ...), href esetén linkként. Üres értéknél helyőrző vagy semmi
export function LegalRow({ label, value, field, href }: { label: string; value: string; field: string; href?: string }) {
  if (!value) return <Missing label={label} field={field} />;

  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
      <dt className="shrink-0 text-slate-600 sm:w-56">{label}</dt>
      <dd className="font-medium text-ink">
        {href ? <a href={href} className="text-brand hover:underline">{value}</a> : value}
      </dd>
    </div>
  );
}

export function Missing({ label, field }: { label: string; field: string }) {
  if (!SHOW_PLACEHOLDERS) return null;

  return (
    <p className="rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-600">
      <span className="font-bold">Hiányzó adat: </span>
      {label}. Kitöltés: <code>src/lib/company.ts</code> → <code>{field}</code>
    </p>
  );
}
