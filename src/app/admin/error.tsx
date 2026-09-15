'use client'; // A hibahatárnak kliens komponensnek kell lennie

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/Card';

// Az admin oldalak és Server Action-ök hibáit (pl. szerveroldali validáció) fogja meg.
// Az admin fejléc megmarad, mert a layout a hibahatáron kívül van
export default function AdminError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Card className="mx-auto max-w-lg p-8 text-center">
      <div className="mb-5 flex justify-center">
        <div className="rounded-full bg-red-100 p-3 text-red-700">
          <AlertCircle size={32} aria-hidden="true" />
        </div>
      </div>

      <h1 className="text-2xl font-bold">Nem sikerült végrehajtani a műveletet</h1>
      <p className="mt-2 leading-relaxed text-slate-700">
        Lehet, hogy hibás adat került az űrlapba, vagy átmeneti hiba történt. Ellenőrizd a megadott értékeket, és próbáld újra.
      </p>
      {error.digest && <p className="mt-4 text-sm text-slate-600">Hibakód: {error.digest}</p>}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => retry()} className={buttonClasses({ className: 'flex-1' })}>
          <RotateCcw size={18} aria-hidden="true" />
          Újrapróbálás
        </button>
        <Link href="/admin/dashboard" className={buttonClasses({ variant: 'secondary', className: 'flex-1' })}>
          Diszpécser pult
        </Link>
      </div>
    </Card>
  );
}
