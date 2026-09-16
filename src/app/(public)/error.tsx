'use client'; // A hibahatárnak kliens komponensnek kell lennie

import { useEffect } from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';
import { COMPANY, phoneHref } from '@/lib/company';
import { buttonClasses } from '@/components/ui/button';

// A nyilvános oldalak váratlan hibái. A fejléc és a lábléc megmarad, így a telefonszám is elérhető
export default function PublicError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const { phone } = COMPANY.contact;

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
      <h1 className="text-4xl font-bold">Valami hiba történt</h1>
      <p className="mt-3 text-lg text-slate-700">
        Az oldalt most nem sikerült betölteni. Kérjük, próbálja újra néhány másodperc múlva.
        {phone && (
          <> Ha sürgős, hívjon minket: <a href={phoneHref(phone)} className="font-semibold text-brand underline">{phone}</a>.</>
        )}
      </p>
      {error.digest && <p className="mt-4 text-sm text-slate-600">Hibakód: {error.digest}</p>}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => retry()} className={buttonClasses({ size: 'lg' })}>
          <RotateCcw size={20} aria-hidden="true" />
          Újrapróbálás
        </button>
        <Link href="/" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
          Vissza a főoldalra
        </Link>
      </div>
    </div>
  );
}
