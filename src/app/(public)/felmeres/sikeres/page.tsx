import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';
import { COMPANY, phoneHref } from '@/lib/company';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = {
  title: 'Igényét megkaptuk',
  robots: { index: false },
};

export default function SuccessPage() {
  const { phone } = COMPANY.contact;

  return (
    <div className="bg-slate-50 px-4 py-16 sm:px-6 md:py-24">
      <Card className="mx-auto max-w-lg p-8 text-center animate-fade-in">
        <div className="mb-5 flex justify-center">
          <div className="rounded-full bg-emerald-100 p-4 text-emerald-700">
            <CheckCircle size={48} aria-hidden="true" />
          </div>
        </div>

        <h1 className="text-4xl font-bold">Köszönjük, megkaptuk az igényét!</h1>

        <p className="mt-4 leading-relaxed text-slate-700">
          Munkatársunk hamarosan felveszi Önnel a kapcsolatot a megadott telefonszámon, és egyeztetjük a részleteket.
          {phone && (
            <> Ha addig kérdése van, hívjon minket: <a href={phoneHref(phone)} className="font-semibold text-brand underline">{phone}</a>.</>
          )}
        </p>

        <Link href="/" className={buttonClasses({ size: 'lg', className: 'mt-8 w-full' })}>
          Vissza a főoldalra
        </Link>
      </Card>
    </div>
  );
}
