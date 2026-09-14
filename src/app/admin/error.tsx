'use client'; // A hibahatárnak kliens komponensnek kell lennie

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, RotateCcw } from 'lucide-react';

// Az admin oldalak és Server Action-ök hibáit (pl. szerveroldali validáció) fogja meg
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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="bg-red-100 text-red-600 p-4 rounded-full">
            <AlertCircle size={40} aria-hidden="true" />
          </div>
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 mb-3">Nem sikerült végrehajtani a műveletet</h1>
        <p className="text-slate-600 mb-6 leading-relaxed">
          Lehet, hogy hibás adat került az űrlapba, vagy átmeneti hiba történt. Ellenőrizd a megadott értékeket, és próbáld újra.
        </p>
        {error.digest && <p className="text-xs text-slate-500 mb-6">Hibakód: {error.digest}</p>}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 bg-brand hover:bg-brand-hover text-white font-bold rounded-xl transition-colors"
          >
            <RotateCcw size={18} aria-hidden="true" />
            Újrapróbálás
          </button>
          <Link
            href="/admin/dashboard"
            className="flex-1 inline-flex items-center justify-center py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
          >
            Diszpécser pult
          </Link>
        </div>
      </div>
    </div>
  );
}
