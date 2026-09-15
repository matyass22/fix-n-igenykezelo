import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle, ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Igényét megkaptuk',
  robots: { index: false },
};

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center animate-fade-in">
        
        <div className="flex justify-center mb-6">
          <div className="bg-emerald-100 text-emerald-700 p-4 rounded-full">
            <CheckCircle size={64} aria-hidden="true" />
          </div>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900 mb-4">
          Kérését megkaptuk!
        </h1>
        
        <p className="text-slate-600 mb-8 leading-relaxed">
          Köszönjük a bizalmát! Az igényét sikeresen rögzítettük a rendszerünkben. 
          Munkatársunk hamarosan felveszi Önnel a kapcsolatot a megadott telefonszámon a részletek egyeztetése céljából.
        </p>

        <Link 
          href="/" 
          className="inline-flex items-center justify-center gap-2 w-full py-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-colors"
        >
          <ArrowLeft size={20} aria-hidden="true" />
          Vissza a főoldalra
        </Link>
      </div>
    </div>
  );
}